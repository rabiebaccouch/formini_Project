// src/app/core/models/index.ts

//  User & Auth 
export type UserRole = 'CANDIDAT' | 'FORMATEUR' | 'ADMIN';
export type NiveauExp = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

export interface User {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: UserRole;
  avatar?: string;
  avatarUrl?: string;
  bio?: string;
  telephone?: string;
  langue: string;
  niveauExperience: NiveauExp;
  emailVerifie: boolean;
  actif: boolean;
  xp: number;
  niveau: string;
  linkedin?: string;
  github?: string;
  streakJours: number;
  dernierConnexion?: string;
  createdAt: string;
}

export interface Candidat extends User {
  objectifApprentissage?: string;
  domainesInteret?: string[];
  posteActuel?: string;
  linkedin?: string;
  github?: string;
}

export interface Formateur extends User {
  specialite?: string;
  anneesExperience?: number;
  linkedin?: string;
  siteWeb?: string;
  statut: 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'SUSPENDU';
  noteGlobale: number;
  totalEtudiants: number;
  totalCours: number;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoginDto {
  email: string;
  motDePasse: string;
}

export interface RegisterDto {
  prenom: string;
  nom: string;
  email: string;
  motDePasse: string;
  role: UserRole;
  specialite?: string;
  objectifApprentissage?: string;
}

//  Course 
export type CoursNiveau = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';
export type CoursStatut = 'BROUILLON' | 'EN_REVISION' | 'PUBLIE' | 'ARCHIVE' | 'REJETE';

export interface Categorie {
  id: string;
  nom: string;
  slug: string;
  description?: string;
  icone: string;
  couleur: string;
  ordre: number;
  _count?: { cours: number };
}

export interface Cours {
  id: string;
  titre: string;
  slug: string;
  description: string;
  descriptionCourte?: string;
  formateurId: string;
  categorieId: string;
  niveau: CoursNiveau;
  langue: string;
  prix: number;
  prixPromo?: number;
  imageUrl?: string;
  videoIntro?: string;
  statut: CoursStatut;
  dureeTotal: number;
  nombreLecons: number;
  objectifs?: string[];
  prerequis?: string[];
  tags?: string[];
  noteGlobale: number;
  nombreAvis: number;
  nombreInscrits: number;
  nombreCertifs: number;
  scoreMini: number;
  isBestseller: boolean;
  isFeatured: boolean;
  publishedAt?: string;
  createdAt: string;
  formateur?: Formateur;
  categorie?: Categorie;
  sections?: Section[];
}

export interface Section {
  id: string;
  coursId: string;
  titre: string;
  description?: string;
  ordre: number;
  lecons?: Lecon[];
}

export type LeconType = 'VIDEO' | 'DOCUMENT' | 'QUIZ' | 'DEVOIR' | 'TEXTE';

export interface Lecon {
  id: string;
  sectionId: string;
  coursId: string;
  titre: string;
  type: LeconType;
  contenu?: string;
  videoUrl?: string;
  videoDuree: number;
  ordre: number;
  estGratuit: boolean;
  xpRecompense: number;
  ressources?: Ressource[];
}

export interface Ressource {
  id: string;
  leconId: string;
  nom: string;
  type: string;
  url: string;
  tailleMo: number;
}

//  Inscription 
export type InscriptionStatut = 'ACTIF' | 'COMPLETE' | 'ABANDONNE' | 'SUSPENDU';

export interface Inscription {
  id: string;
  candidatId: string;
  coursId: string;
  dateInscription: string;
  progression: number;
  statut: InscriptionStatut;
  dateFin?: string;
  certificatDisponible: boolean;
  derniereConnexionCours?: string;
  scoreGlobal?: number;
  leconActuelle?: string;
  cours?: Cours;
}

export interface ProgressionLecon {
  id: string;
  inscriptionId: string;
  leconId: string;
  complete: boolean;
  tempsVisionne: number;
  completedAt?: string;
}

//  Evaluation 
export type EvalType = 'QUIZ' | 'EXAMEN_FINAL' | 'DEVOIR';
export type QuestionType = 'QCM' | 'VRAI_FAUX' | 'REPONSE_COURTE' | 'QCM_MULTIPLE';

export interface Evaluation {
  id: string;
  coursId: string;
  leconId?: string;
  titre: string;
  type: EvalType;
  description?: string;
  dureeMinutes: number;
  scoreMinimum: number;
  tentativesMax: number;
  melangerQuestions: boolean;
  afficherReponses: boolean;
  questions?: QuestionQuiz[];
}

export interface QuestionQuiz {
  id: string;
  evaluationId: string;
  texte: string;
  type: QuestionType;
  options?: QuizOption[];
  explication?: string;
  points: number;
  ordre: number;
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface SoumissionEvaluation {
  id: string;
  evaluationId: string;
  candidatId: string;
  score: number;
  reponses: Record<string, string>;
  statut: 'EN_COURS' | 'SOUMIS' | 'CORRIGE' | 'EXPIRE';
  tentativeNum: number;
  reussi: boolean;
  correction?: Record<string, CorrectionItem>;
  commenceAt: string;
  soumisAt?: string;
}

export interface CorrectionItem {
  reponseCandidat: string;
  correcte: boolean;
  reponseCorrecte: string;
  explication?: string;
  points: number;
}

//  Certificat 
export interface Certificat {
  id: string;
  inscriptionId: string;
  candidatId: string;
  coursId: string;
  codeVerification: string;
  qrCodeUrl?: string;
  pdfUrl?: string;
  scoreObtenu: number;
  dureeCompletion: number;
  dateEmission: string;
  valide: boolean;
  cours?: Cours;
}

//  Notification 
export type NotifType = 'INSCRIPTION' | 'PROGRESSION' | 'QUIZ' | 'CERTIFICAT' | 'MESSAGE' | 'SYSTEME' | 'PROMO';

export interface Notification {
  id: string;
  utilisateurId: string;
  type: NotifType;
  titre: string;
  message: string;
  lien?: string;
  lue: boolean;
  createdAt: string;
}

//  Message 
export interface Message {
  id: string;
  expediteurId: string;
  destinataireId: string;
  coursId?: string;
  contenu: string;
  lu: boolean;
  createdAt: string;
  expediteur?: User;
  destinataire?: User;
}

export interface Conversation {
  userId: string;
  user: User;
  lastMessage?: Message;
  unreadCount: number;
  cours?: Cours;
}

//  Avis 
export interface Avis {
  id: string;
  coursId: string;
  candidatId: string;
  note: number;
  commentaire?: string;
  createdAt: string;
  candidat?: User;
}

//  Badge / Gamification 
export interface Badge {
  id: string;
  nom: string;
  description: string;
  icone: string;
  type: string;
  xpRecompense: number;
  obtained?: boolean;
  obtainedAt?: string;
}

//  Support 
export interface SupportTicket {
  id: string;
  utilisateurId: string;
  sujet: string;
  message: string;
  categorie: string;
  priorite: 'BASSE' | 'NORMALE' | 'HAUTE' | 'URGENTE';
  statut: 'OUVERT' | 'EN_COURS' | 'RESOLU' | 'FERME';
  reponse?: string;
  createdAt: string;
}

//  API Response 
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FilterCoursDto {
  page?: number;
  limit?: number;
  search?: string;
  categorie?: string;
  niveau?: CoursNiveau;
  langue?: string;
  minRating?: number;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

//  Dashboard Stats 
export interface CandidatStats {
  coursInscrits: number;
  coursTermines: number;
  certificats: number;
  streakJours: number;
  xp: number;
  progressionMoyenne: number;
  tempsTotal: number;
  badgesCount: number;
}

export interface FormateurStats {
  totalEtudiants: number;
  totalCours: number;
  revenue: number;
  avgRating: number;
  coursActifs: number;
  certificatsEmis: number;
  submissionsEnAttente: number;
}

export interface AdminStats {
  totalUsers: number;
  totalTrainers: number;
  totalCourses: number;
  totalRevenue: number;
  totalCertificates: number;
  platformRating: number;
  pendingApprovals: number;
  openTickets: number;
}
