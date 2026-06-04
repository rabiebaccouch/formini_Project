import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Formateur } from '../auth/entities/formateur.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { DEFAULT_CATEGORIES } from './default-categories';
import { Categorie } from './entities/categorie.entity';
import { Cours } from './entities/cours.entity';

@Injectable()
export class CoursesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Cours) private readonly courses: Repository<Cours>,
    @InjectRepository(Categorie) private readonly categories: Repository<Categorie>,
  ) {}

  async list(query: any) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 12)));
    const qb = this.courses.createQueryBuilder('course')
      .leftJoinAndSelect('course.categorie', 'categorie')
      .leftJoinAndSelect('course.formateur', 'formateur')
      .leftJoinAndSelect('formateur.utilisateur', 'trainer');
    if (query.status && query.status !== 'ALL') {
      qb.where('course.statut = :status', { status: query.status });
    } else if (!query.includeAll) {
      qb.where('course.statut = :status', { status: 'PUBLIE' });
    }
    if (query.search) qb.andWhere('(course.titre LIKE :q OR course.description LIKE :q)', { q: `%${query.search}%` });
    if (query.categorie) qb.andWhere('(categorie.slug = :cat OR categorie.nom = :cat)', { cat: query.categorie });
    if (query.niveau) qb.andWhere('course.niveau = :niveau', { niveau: query.niveau });
    qb.orderBy(query.sort === 'rating' ? 'course.noteGlobale' : 'course.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data: data.map((course) => this.toClient(course)), total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findBySlug(slug: string) {
    const course = await this.courses.findOne({
      where: { slug },
      relations: { categorie: true, formateur: { utilisateur: true }, lecons: true },
    });
    if (!course) throw new NotFoundException('Course not found.');
    return this.toClient(course);
  }

  async trainerProfile(idOrSlug: string) {
    const trainers = await this.dataSource.getRepository(Formateur).find({
      where: { statut: 'VALIDE' },
      relations: { utilisateur: true },
      order: { createdAt: 'DESC' },
    });
    const lookup = this.slugify(idOrSlug || '');
    const trainer = trainers.find((item) => (
      item.id === idOrSlug ||
      item.utilisateurId === idOrSlug ||
      this.slugify(`${item.utilisateur?.prenom || ''} ${item.utilisateur?.nom || ''}`.trim()) === lookup ||
      this.slugify(item.utilisateur?.email || '') === lookup
    ));
    if (!trainer) throw new NotFoundException('Trainer profile not found.');
    const courses = await this.courses.find({
      where: { formateurId: trainer.id, statut: 'PUBLIE' },
      relations: { categorie: true, formateur: { utilisateur: true } },
      order: { publishedAt: 'DESC', createdAt: 'DESC' },
    });
    const rating = courses.length
      ? Number((courses.reduce((sum, course) => sum + Number(course.noteGlobale || 0), 0) / courses.length).toFixed(1))
      : Number(trainer.noteGlobale || 0);
    return {
      id: trainer.id,
      userId: trainer.utilisateurId,
      name: `${trainer.utilisateur.prenom} ${trainer.utilisateur.nom}`.trim() || trainer.utilisateur.email,
      slug: this.slugify(`${trainer.utilisateur.prenom} ${trainer.utilisateur.nom}`.trim() || trainer.utilisateur.email),
      initials: `${trainer.utilisateur.prenom?.[0] || trainer.utilisateur.email?.[0] || 'T'}${trainer.utilisateur.nom?.[0] || ''}`.toUpperCase(),
      speciality: trainer.specialite || 'Professional trainer',
      bio: trainer.utilisateur.bio || `${trainer.utilisateur.prenom} creates practical Formini courses with structured lessons, exercises, and real-world workflows.`,
      avatar: trainer.utilisateur.avatar,
      rating,
      students: courses.reduce((sum, course) => sum + course.nombreInscrits, 0) || trainer.totalEtudiants,
      courses: courses.map((course) => this.toClient(course)),
      certificates: [
        { title: 'Verified Formini Trainer', issuer: 'Formini', issuedAt: trainer.createdAt },
        ...(trainer.specialite ? [{ title: `${trainer.specialite} Specialist`, issuer: 'Formini', issuedAt: trainer.createdAt }] : []),
      ],
      reviews: courses.flatMap((course) => course.nombreAvis > 0 ? [{
        id: `review-${course.id}`,
        courseId: course.id,
        course: course.titre,
        rating: Number(course.noteGlobale || 0),
        comment: 'Learners rated this course highly for clarity and practical outcomes.',
        helpfulVotes: Math.round(course.nombreAvis / 2),
      }] : []),
    };
  }

  async create(trainerUserId: string, dto: CreateCourseDto) {
    const trainer = await this.dataSource.getRepository(Formateur).findOne({ where: { utilisateurId: trainerUserId } });
    if (!trainer) throw new NotFoundException('Trainer profile not found.');
    const course = this.courses.create({
      titre: dto.titre.trim(),
      slug: dto.slug || this.slugify(dto.titre),
      description: dto.description,
      descriptionCourte: dto.descriptionCourte,
      formateurId: trainer.id,
      categorieId: dto.categorieId,
      niveau: dto.niveau || 'DEBUTANT',
      langue: dto.langue || 'fr',
      prix: String(dto.prix || 0),
      imageUrl: dto.imageUrl,
      videoIntro: dto.videoIntro,
      objectifs: dto.objectifs || [],
      tags: dto.tags || [],
      statut: 'BROUILLON',
    });
    return this.toClient(await this.courses.save(course));
  }

  async mine(trainerUserId: string) {
    const trainer = await this.dataSource.getRepository(Formateur).findOne({ where: { utilisateurId: trainerUserId } });
    if (!trainer) return [];
    const courses = await this.courses.find({ where: { formateurId: trainer.id }, relations: { categorie: true }, order: { updatedAt: 'DESC' } });
    return courses.map((course) => this.toClient(course));
  }

  async submitForReview(id: string, trainerUserId: string) {
    const course = await this.courses.findOne({ where: { id }, relations: { formateur: true } });
    if (!course || course.formateur.utilisateurId !== trainerUserId) throw new NotFoundException('Course not found.');
    course.statut = 'EN_REVISION';
    return this.toClient(await this.courses.save(course));
  }

  async updateStatus(id: string, statut: 'PUBLIE' | 'REJETE' | 'ARCHIVE') {
    const course = await this.courses.findOne({ where: { id } });
    if (!course) throw new NotFoundException('Course not found.');
    course.statut = statut;
    course.publishedAt = statut === 'PUBLIE' ? new Date() : course.publishedAt;
    return this.toClient(await this.courses.save(course));
  }

  async categoriesList() {
    await this.ensureDefaultCategories();
    return this.categories.find({ where: { actif: true }, order: { ordre: 'ASC', nom: 'ASC' } });
  }

  async adminList(query: any) {
    return this.list({ ...query, includeAll: true, status: query.status || 'ALL' });
  }

  async adminCategories(query: any) {
    await this.ensureDefaultCategories();
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 12)));
    const qb = this.categories.createQueryBuilder('category')
      .where('category.actif = :active', { active: true });
    if (query.search) {
      qb.andWhere('(category.nom LIKE :q OR category.slug LIKE :q OR category.description LIKE :q)', { q: `%${query.search}%` });
    }
    qb.orderBy('category.ordre', 'ASC').addOrderBy('category.nom', 'ASC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    const counts = await this.courses.createQueryBuilder('course')
      .select('course.categorieId', 'categorieId')
      .addSelect('COUNT(course.id)', 'count')
      .groupBy('course.categorieId')
      .getRawMany();
    const countMap = new Map(counts.map((row) => [row.categorieId, Number(row.count)]));
    return {
      data: data.map((category) => ({ ...category, courses: countMap.get(category.id) || 0 })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async recommendations(query: any) {
    const qb = this.courses.createQueryBuilder('course')
      .leftJoinAndSelect('course.categorie', 'categorie')
      .leftJoinAndSelect('course.formateur', 'formateur')
      .leftJoinAndSelect('formateur.utilisateur', 'trainer')
      .where('course.statut = :status', { status: 'PUBLIE' });
    if (query.categorie) qb.andWhere('(categorie.slug = :cat OR categorie.nom = :cat)', { cat: query.categorie });
    if (query.level) qb.andWhere('course.niveau = :level', { level: query.level });
    if (query.search) qb.andWhere('(course.titre LIKE :q OR course.description LIKE :q OR JSON_SEARCH(course.tags, "one", :tag) IS NOT NULL)', { q: `%${query.search}%`, tag: `%${query.search}%` });
    const rows = await qb.orderBy('course.isFeatured', 'DESC').addOrderBy('course.noteGlobale', 'DESC').addOrderBy('course.nombreInscrits', 'DESC').take(8).getMany();
    return rows.map((course) => this.toClient(course));
  }

  async platformAnalytics() {
    const [courses, categories] = await Promise.all([
      this.courses.find({ relations: { categorie: true } }),
      this.categories.find({ where: { actif: true } }),
    ]);
    const published = courses.filter((course) => course.statut === 'PUBLIE');
    const revenuePotential = courses.reduce((sum, course) => sum + Number(course.prix) * course.nombreInscrits, 0);
    return {
      totalCourses: courses.length,
      publishedCourses: published.length,
      pendingCourses: courses.filter((course) => course.statut === 'EN_REVISION').length,
      categories: categories.length,
      totalEnrollments: courses.reduce((sum, course) => sum + course.nombreInscrits, 0),
      averageRating: published.length ? Number((published.reduce((sum, course) => sum + Number(course.noteGlobale), 0) / published.length).toFixed(2)) : 0,
      revenuePotential,
      categoryBreakdown: categories.map((category) => ({
        name: category.nom,
        slug: category.slug,
        count: courses.filter((course) => course.categorieId === category.id).length,
      })),
    };
  }

  async saveCategory(dto: { id?: string; nom?: string; name?: string; slug?: string; description?: string; desc?: string; icone?: string; icon?: string; couleur?: string; color?: string }) {
    const name = (dto.nom || dto.name || '').trim();
    if (!name) throw new BadRequestException('Category name is required.');
    const slug = this.slugify(dto.slug || name);
    const existing = dto.id
      ? await this.categories.findOne({ where: { id: dto.id } })
      : await this.categories.findOne({ where: [{ slug }, { nom: name }] });
    const category = existing ?? this.categories.create();
    category.nom = name;
    category.slug = slug;
    category.description = dto.description || dto.desc || null;
    category.icone = dto.icone || dto.icon || 'book';
    category.couleur = dto.couleur || dto.color || '#7c3aed';
    category.actif = true;
    return this.categories.save(category);
  }

  async deleteCategory(idOrSlug: string) {
    const category = await this.categories.findOne({ where: [{ id: idOrSlug }, { slug: idOrSlug }] });
    if (!category) throw new NotFoundException('Category not found.');
    category.actif = false;
    return this.categories.save(category);
  }

  private async ensureDefaultCategories() {
    const existing = await this.categories.find();
    const bySlug = new Map(existing.map((category) => [category.slug, category]));
    const missing = DEFAULT_CATEGORIES.filter((category) => !bySlug.has(category.slug));
    const updates = DEFAULT_CATEGORIES
      .map((category) => {
        const current = bySlug.get(category.slug);
        if (!current) return null;
        const shouldUpdate = current.icone !== category.icone || !current.description || current.ordre !== category.ordre;
        return shouldUpdate ? { ...current, ...category, actif: current.actif } : null;
      })
      .filter(Boolean) as Categorie[];
    if (!missing.length && !updates.length) return;
    await this.categories.save([
      ...updates,
      ...missing.map((category) => this.categories.create({ ...category, actif: true })),
    ]);
  }

  private toClient(course: Cours) {
    return {
      id: course.id,
      slug: course.slug,
      titre: course.titre,
      title: course.titre,
      description: course.description,
      descriptionCourte: course.descriptionCourte,
      imageUrl: course.imageUrl,
      image: course.imageUrl,
      videoIntro: course.videoIntro,
      niveau: course.niveau,
      langue: course.langue,
      prix: Number(course.prix),
      statut: course.statut,
      lessons: course.nombreLecons,
      rating: Number(course.noteGlobale),
      reviews: course.nombreAvis,
      students: course.nombreInscrits,
      category: course.categorie?.nom,
      instructor: course.formateur?.utilisateur ? `${course.formateur.utilisateur.prenom} ${course.formateur.utilisateur.nom}` : undefined,
      objectifs: course.objectifs || [],
      tags: course.tags || [],
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
    };
  }

  private slugify(value: string) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
}
