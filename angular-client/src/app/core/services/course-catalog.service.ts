import { Injectable } from '@angular/core';

export interface CourseSection {
  title: string;
  count: number;
  open: boolean;
  lessons: { title: string; free: boolean; dur: string }[];
}

export interface CourseCatalogItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  duration: string;
  level: string;
  lessons: number;
  rating: number;
  reviews: string;
  image: string;
  gradient: string;
  bestseller: boolean;
  instructor: string;
  instructorInitials: string;
  students: string;
  description: string;
  price: number;
  originalPrice?: number;
  objectives: string[];
  sections: CourseSection[];
}

export interface EnrolledCourseView extends CourseCatalogItem {
  progress: number;
  status: 'active' | 'complete' | 'abandoned';
  lesson: number;
  last: string;
}

@Injectable({ providedIn: 'root' })
export class CourseCatalogService {
  private readonly courses: CourseCatalogItem[] = [
    {
      id: '1',
      slug: 'machine-learning-az',
      title: 'Machine Learning A-Z: Python & R',
      category: 'IA & ML',
      duration: '42h',
      level: 'Advanced',
      lessons: 186,
      rating: 4.9,
      reviews: '12.4k',
      image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#1e1b4b,#312e81)',
      bestseller: true,
      instructor: 'Dr. Ryan Mansouri',
      instructorInitials: 'RM',
      students: '89,420',
      description: 'Build practical machine learning models with Python and R, from data preparation to deployment-ready workflows.',
      price: 0,
      objectives: [
        'Prepare datasets for supervised and unsupervised learning',
        'Train regression, classification, and clustering models',
        'Evaluate model quality with the right metrics',
        'Build reusable notebooks for real projects',
        'Understand deployment-ready ML workflows',
        'Earn a verified Formini certificate',
      ],
      sections: [
        { title: 'Getting Started', count: 8, open: true, lessons: [
          { title: 'Welcome and Course Setup', free: true, dur: '6:10' },
          { title: 'Python and R Tooling', free: true, dur: '12:20' },
          { title: 'Data Science Workflow', free: false, dur: '18:30' },
        ] },
        { title: 'Regression Models', count: 32, open: false, lessons: [
          { title: 'Simple Linear Regression', free: false, dur: '24:10' },
          { title: 'Multiple Regression', free: false, dur: '28:00' },
        ] },
        { title: 'Classification and Clustering', count: 42, open: false, lessons: [
          { title: 'Logistic Regression', free: false, dur: '22:40' },
          { title: 'K-Means Clustering', free: false, dur: '25:30' },
        ] },
      ],
    },
    {
      id: '2',
      slug: 'react-developer-2025',
      title: 'The Complete React Developer 2025',
      category: 'Informatique',
      duration: '58h',
      level: 'Intermediate',
      lessons: 240,
      rating: 4.8,
      reviews: '8.9k',
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#0c4a6e,#0284c7)',
      bestseller: false,
      instructor: 'Zach Adams',
      instructorInitials: 'ZA',
      students: '54,000',
      description: 'Create production-ready React applications with components, hooks, routing, API integration, and modern tooling.',
      price: 0,
      objectives: [
        'Build component-driven React interfaces',
        'Manage state with hooks and context',
        'Connect applications to APIs',
        'Implement routing and protected pages',
        'Test and ship production builds',
        'Create a complete portfolio project',
      ],
      sections: [
        { title: 'React Foundations', count: 18, open: true, lessons: [
          { title: 'Project Setup', free: true, dur: '8:30' },
          { title: 'Components and Props', free: true, dur: '16:40' },
          { title: 'State and Events', free: false, dur: '21:15' },
        ] },
        { title: 'Application Architecture', count: 28, open: false, lessons: [
          { title: 'Routing', free: false, dur: '19:20' },
          { title: 'API Integration', free: false, dur: '26:00' },
        ] },
      ],
    },
    {
      id: '3',
      slug: 'figma-masterclass',
      title: 'Figma Masterclass & Design Systems',
      category: 'Design',
      duration: '28h',
      level: 'Beginner',
      lessons: 115,
      rating: 4.7,
      reviews: '5.2k',
      image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#14532d,#15803d)',
      bestseller: false,
      instructor: 'Marie Laurent',
      instructorInitials: 'ML',
      students: '31,000',
      description: 'Master Figma, auto layout, components, responsive UI, prototypes, and handoff-ready design systems.',
      price: 49,
      originalPrice: 199,
      objectives: [
        'Master Figma from beginner to professional level',
        'Build reusable components and design tokens',
        'Create responsive layouts with Auto Layout',
        'Prototype flows and interaction states',
        'Prepare developer handoff documentation',
        'Earn a verified design certificate',
      ],
      sections: [
        { title: 'Introduction to Figma', count: 8, open: true, lessons: [
          { title: 'Welcome and Setup', free: true, dur: '5:20' },
          { title: 'Interface Overview', free: true, dur: '12:40' },
          { title: 'Your First Design', free: false, dur: '18:30' },
        ] },
        { title: 'Components and Auto Layout', count: 15, open: false, lessons: [
          { title: 'Creating Components', free: false, dur: '24:30' },
          { title: 'Auto Layout Deep Dive', free: false, dur: '31:20' },
        ] },
        { title: 'Design Systems', count: 10, open: false, lessons: [
          { title: 'Design Tokens', free: false, dur: '28:15' },
          { title: 'Documentation', free: false, dur: '16:40' },
        ] },
      ],
    },
    {
      id: '4',
      slug: 'ethical-hacking',
      title: 'Ethical Hacking & Penetration Testing',
      category: 'Cybersecurity',
      duration: '65h',
      level: 'Advanced',
      lessons: 295,
      rating: 4.9,
      reviews: '7.8k',
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#7c2d12,#c2410c)',
      bestseller: true,
      instructor: 'Karim Haddad',
      instructorInitials: 'KH',
      students: '42,000',
      description: 'Learn safe penetration testing workflows, lab setup, reporting, and defensive security thinking.',
      price: 0,
      objectives: [
        'Set up legal security labs',
        'Understand reconnaissance workflows',
        'Perform vulnerability assessment',
        'Write professional security reports',
        'Practice defensive remediation',
        'Prepare for security interviews',
      ],
      sections: [
        { title: 'Lab and Methodology', count: 20, open: true, lessons: [
          { title: 'Legal Scope and Ethics', free: true, dur: '10:00' },
          { title: 'Lab Setup', free: true, dur: '18:20' },
        ] },
        { title: 'Web Application Testing', count: 44, open: false, lessons: [
          { title: 'OWASP Overview', free: false, dur: '25:45' },
          { title: 'Reporting Findings', free: false, dur: '16:30' },
        ] },
      ],
    },
    {
      id: '5',
      slug: 'aws-solutions-architect',
      title: 'AWS Solutions Architect Associate',
      category: 'Cloud & DevOps',
      duration: '48h',
      level: 'Intermediate',
      lessons: 182,
      rating: 4.8,
      reviews: '6.1k',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#3b0764,#7e22ce)',
      bestseller: false,
      instructor: 'Sarah Cloud',
      instructorInitials: 'SC',
      students: '38,500',
      description: 'Design scalable AWS architectures using core services, networking, security, and cost-aware patterns.',
      price: 0,
      objectives: ['Design cloud architectures', 'Choose AWS services', 'Secure workloads', 'Estimate costs', 'Prepare for certification'],
      sections: [
        { title: 'AWS Core Services', count: 24, open: true, lessons: [
          { title: 'Accounts and Regions', free: true, dur: '9:50' },
          { title: 'Compute Basics', free: false, dur: '20:10' },
        ] },
      ],
    },
    {
      id: '6',
      slug: 'data-analysis-python',
      title: 'Data Analysis with Python & Pandas',
      category: 'Data Science',
      duration: '34h',
      level: 'Intermediate',
      lessons: 148,
      rating: 4.6,
      reviews: '3.4k',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#1e3a5f,#2563eb)',
      bestseller: false,
      instructor: 'Nour Bensaid',
      instructorInitials: 'NB',
      students: '27,800',
      description: 'Analyze, clean, visualize, and report data with Python, Pandas, and modern notebook workflows.',
      price: 0,
      objectives: ['Clean messy datasets', 'Analyze data with Pandas', 'Build charts', 'Create reports', 'Automate notebooks'],
      sections: [
        { title: 'Pandas Fundamentals', count: 18, open: true, lessons: [
          { title: 'Notebook Setup', free: true, dur: '7:15' },
          { title: 'DataFrames', free: true, dur: '18:40' },
        ] },
      ],
    },
    {
      id: '7',
      slug: 'deep-learning',
      title: 'Deep Learning Specialization',
      category: 'IA & ML',
      duration: '52h',
      level: 'Advanced',
      lessons: 210,
      rating: 4.9,
      reviews: '9.2k',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#1a0533,#5b21b6)',
      bestseller: true,
      instructor: 'Amina Neural',
      instructorInitials: 'AN',
      students: '45,200',
      description: 'Study neural networks, computer vision, sequence models, and applied deep learning projects.',
      price: 0,
      objectives: ['Train neural networks', 'Use CNN and RNN models', 'Tune deep models', 'Build applied AI projects'],
      sections: [
        { title: 'Neural Network Basics', count: 22, open: true, lessons: [
          { title: 'Perceptrons', free: true, dur: '12:10' },
          { title: 'Backpropagation', free: false, dur: '30:00' },
        ] },
      ],
    },
    {
      id: '8',
      slug: 'nestjs-advanced',
      title: 'NestJS: Advanced Backend Development',
      category: 'Informatique',
      duration: '36h',
      level: 'Advanced',
      lessons: 164,
      rating: 4.8,
      reviews: '2.1k',
      image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#052e16,#15803d)',
      bestseller: false,
      instructor: 'Sami Mansouri',
      instructorInitials: 'SM',
      students: '18,900',
      description: 'Build modular NestJS APIs with authentication, validation, database access, testing, and deployment.',
      price: 0,
      objectives: ['Structure NestJS modules', 'Secure API routes', 'Use TypeORM', 'Write tests', 'Deploy backend services'],
      sections: [
        { title: 'Architecture', count: 14, open: true, lessons: [
          { title: 'Modules and Providers', free: true, dur: '14:30' },
          { title: 'Validation and Pipes', free: false, dur: '20:10' },
        ] },
      ],
    },
    {
      id: '9',
      slug: 'genie-civil-fondamentaux',
      title: 'Civil Engineering: Foundations & Calculations',
      category: 'Civil Engineering',
      duration: '40h',
      level: 'Intermediate',
      lessons: 180,
      rating: 4.7,
      reviews: '1.8k',
      image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#1c1408,#92400e)',
      bestseller: false,
      instructor: 'Imen Trabelsi',
      instructorInitials: 'IT',
      students: '9,300',
      description: 'Review civil engineering fundamentals, structural loads, materials, and calculation methods.',
      price: 0,
      objectives: ['Understand structural loads', 'Calculate basic elements', 'Read engineering drawings', 'Apply standards'],
      sections: [
        { title: 'Structural Basics', count: 20, open: true, lessons: [
          { title: 'Loads and Supports', free: true, dur: '15:00' },
          { title: 'Materials', free: false, dur: '19:20' },
        ] },
      ],
    },
    {
      id: '10',
      slug: 'math-superieur',
      title: 'Advanced Mathematics for Engineers',
      category: 'Mathematics',
      duration: '60h',
      level: 'Advanced',
      lessons: 240,
      rating: 4.8,
      reviews: '2.4k',
      image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#1e1b4b,#6d28d9)',
      bestseller: false,
      instructor: 'Hatem Ferjani',
      instructorInitials: 'HF',
      students: '12,600',
      description: 'Strengthen calculus, linear algebra, probability, and engineering mathematics foundations.',
      price: 0,
      objectives: ['Solve calculus problems', 'Use linear algebra', 'Apply probability', 'Model engineering systems'],
      sections: [
        { title: 'Calculus Refresher', count: 30, open: true, lessons: [
          { title: 'Limits and Continuity', free: true, dur: '18:00' },
          { title: 'Differentiation', free: false, dur: '24:00' },
        ] },
      ],
    },
    {
      id: '11',
      slug: 'digital-marketing',
      title: 'Digital Marketing Masterclass 2025',
      category: 'Marketing',
      duration: '30h',
      level: 'Beginner',
      lessons: 140,
      rating: 4.6,
      reviews: '4.1k',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#4a0505,#be123c)',
      bestseller: false,
      instructor: 'Leila Market',
      instructorInitials: 'LM',
      students: '22,400',
      description: 'Plan campaigns, write funnels, analyze performance, and grow digital audiences with practical tools.',
      price: 0,
      objectives: ['Plan campaigns', 'Use analytics', 'Write landing pages', 'Optimize conversions', 'Build reports'],
      sections: [
        { title: 'Marketing Foundations', count: 16, open: true, lessons: [
          { title: 'Audience Research', free: true, dur: '11:30' },
          { title: 'Campaign Goals', free: false, dur: '17:45' },
        ] },
      ],
    },
    {
      id: '12',
      slug: 'business-intelligence',
      title: 'Business Intelligence & Tableau',
      category: 'Business',
      duration: '38h',
      level: 'Intermediate',
      lessons: 162,
      rating: 4.7,
      reviews: '3.2k',
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#0d2b08,#16a34a)',
      bestseller: false,
      instructor: 'Maya BI',
      instructorInitials: 'MB',
      students: '16,200',
      description: 'Create dashboards, model KPIs, and communicate business insights with Tableau and BI practices.',
      price: 0,
      objectives: ['Model KPIs', 'Create dashboards', 'Connect datasets', 'Tell data stories', 'Prepare BI reports'],
      sections: [
        { title: 'BI Workflow', count: 18, open: true, lessons: [
          { title: 'From Data to Insight', free: true, dur: '10:20' },
          { title: 'Dashboard Design', free: false, dur: '22:15' },
        ] },
      ],
    },
    {
      id: '13',
      slug: 'stripe-payment-systems',
      title: 'Stripe Payments for SaaS Platforms',
      category: 'Commerce',
      duration: '24h',
      level: 'Advanced',
      lessons: 96,
      rating: 4.8,
      reviews: '1.9k',
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#312e81,#4f46e5)',
      bestseller: true,
      instructor: 'Nora Fintech',
      instructorInitials: 'NF',
      students: '11,800',
      description: 'Implement checkout, subscriptions, invoices, refunds, and payment webhooks for production SaaS applications.',
      price: 79,
      originalPrice: 219,
      objectives: ['Build secure checkout flows', 'Handle webhooks safely', 'Model subscriptions', 'Process refunds', 'Audit payment events'],
      sections: [
        { title: 'Payment Foundations', count: 14, open: true, lessons: [
          { title: 'Payments Architecture', free: true, dur: '13:10' },
          { title: 'Checkout Sessions', free: false, dur: '21:30' },
        ] },
        { title: 'Subscriptions and Webhooks', count: 22, open: false, lessons: [
          { title: 'Subscription Lifecycle', free: false, dur: '25:00' },
          { title: 'Webhook Security', free: false, dur: '19:50' },
        ] },
      ],
    },
    {
      id: '14',
      slug: 'kubernetes-production',
      title: 'Kubernetes Production Operations',
      category: 'Cloud & DevOps',
      duration: '44h',
      level: 'Advanced',
      lessons: 170,
      rating: 4.9,
      reviews: '4.6k',
      image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#082f49,#0369a1)',
      bestseller: true,
      instructor: 'Omar Cloud',
      instructorInitials: 'OC',
      students: '24,700',
      description: 'Operate Kubernetes clusters with observability, autoscaling, deployment strategies, security, and incident response.',
      price: 89,
      originalPrice: 249,
      objectives: ['Deploy resilient workloads', 'Configure observability', 'Secure clusters', 'Use Helm and GitOps', 'Troubleshoot incidents'],
      sections: [
        { title: 'Cluster Operations', count: 20, open: true, lessons: [
          { title: 'Production Cluster Anatomy', free: true, dur: '12:40' },
          { title: 'Deployments and Rollbacks', free: false, dur: '24:10' },
        ] },
      ],
    },
    {
      id: '15',
      slug: 'revit-architecture-pro',
      title: 'Revit Architecture Professional Workflow',
      category: 'Architecture',
      duration: '36h',
      level: 'Intermediate',
      lessons: 132,
      rating: 4.7,
      reviews: '2.8k',
      image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#3f3f46,#71717a)',
      bestseller: false,
      instructor: 'Salma Studio',
      instructorInitials: 'SS',
      students: '13,400',
      description: 'Create coordinated architectural models, sheets, schedules, families, and client-ready documentation in Revit.',
      price: 59,
      objectives: ['Model buildings accurately', 'Create parametric families', 'Prepare sheets', 'Coordinate schedules', 'Export presentation sets'],
      sections: [
        { title: 'BIM Essentials', count: 18, open: true, lessons: [
          { title: 'Project Setup', free: true, dur: '10:30' },
          { title: 'Levels, Grids, and Views', free: false, dur: '20:00' },
        ] },
      ],
    },
    {
      id: '16',
      slug: 'business-english-executives',
      title: 'Business English for Executive Communication',
      category: 'Languages',
      duration: '22h',
      level: 'Intermediate',
      lessons: 88,
      rating: 4.6,
      reviews: '3.7k',
      image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#064e3b,#0f766e)',
      bestseller: false,
      instructor: 'Emma Diallo',
      instructorInitials: 'ED',
      students: '19,600',
      description: 'Improve meetings, negotiations, presentations, email writing, and professional confidence in English.',
      price: 35,
      objectives: ['Lead meetings clearly', 'Negotiate professionally', 'Write polished emails', 'Present with confidence', 'Build workplace vocabulary'],
      sections: [
        { title: 'Professional Communication', count: 14, open: true, lessons: [
          { title: 'Meeting Language', free: true, dur: '9:20' },
          { title: 'Executive Email Patterns', free: false, dur: '16:30' },
        ] },
      ],
    },
    {
      id: '17',
      slug: 'power-bi-enterprise',
      title: 'Power BI Enterprise Analytics',
      category: 'Data Science',
      duration: '32h',
      level: 'Advanced',
      lessons: 124,
      rating: 4.8,
      reviews: '5.5k',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
      gradient: 'linear-gradient(135deg,#713f12,#ca8a04)',
      bestseller: true,
      instructor: 'Maya BI',
      instructorInitials: 'MB',
      students: '29,100',
      description: 'Build governed Power BI models, DAX measures, refresh pipelines, and executive dashboards for enterprise teams.',
      price: 69,
      originalPrice: 199,
      objectives: ['Model star schemas', 'Write advanced DAX', 'Publish dashboards', 'Configure refresh', 'Improve report performance'],
      sections: [
        { title: 'Enterprise BI Modeling', count: 20, open: true, lessons: [
          { title: 'Semantic Model Design', free: true, dur: '14:10' },
          { title: 'DAX Measures That Scale', free: false, dur: '23:20' },
        ] },
      ],
    },
  ];

  allCourses(): CourseCatalogItem[] {
    return this.courses.map((course) => ({ ...course, sections: this.cloneSections(course.sections) }));
  }

  getBySlug(slug: string | null | undefined): CourseCatalogItem {
    const course = this.findRawBySlug(slug) ?? this.courses[0];
    return { ...course, sections: this.cloneSections(course.sections) };
  }

  findBySlug(slug: string | null | undefined): CourseCatalogItem | null {
    const course = this.findRawBySlug(slug);
    return course ? { ...course, sections: this.cloneSections(course.sections) } : null;
  }

  getEnrolledSlugs(ownerKey: string): string[] {
    try {
      const value = JSON.parse(localStorage.getItem(this.enrollmentKey(ownerKey)) || '[]');
      const stored = Array.isArray(value) ? value.filter(Boolean).map(String) : [];
      return this.withDemoCandidateCourses(ownerKey, stored);
    } catch {
      return this.withDemoCandidateCourses(ownerKey, []);
    }
  }

  getEnrolledCourses(ownerKey: string): EnrolledCourseView[] {
    const progress = this.readProgress(ownerKey);
    return this.getEnrolledSlugs(ownerKey)
      .map((slug) => this.findBySlug(slug))
      .filter((course): course is CourseCatalogItem => !!course)
      .map((course) => {
        const pct = Math.max(0, Math.min(100, Number(progress[course.slug] ?? 0)));
        return {
          ...course,
          progress: pct,
          status: pct >= 100 ? 'complete' : 'active',
          lesson: Math.max(1, Math.round((pct / 100) * course.lessons)),
          last: pct > 0 ? 'Recently' : 'Not started yet',
        } as EnrolledCourseView;
      });
  }

  enroll(slug: string, ownerKey: string): void {
    const course = this.findBySlug(slug);
    if (!course) return;
    const existing = this.getEnrolledSlugs(ownerKey);
    if (!existing.includes(course.slug)) {
      localStorage.setItem(this.enrollmentKey(ownerKey), JSON.stringify([...existing, course.slug]));
    }
    const progress = this.readProgress(ownerKey);
    if (progress[course.slug] === undefined) {
      progress[course.slug] = 0;
      localStorage.setItem(this.progressKey(ownerKey), JSON.stringify(progress));
    }
  }

  isEnrolled(slug: string, ownerKey: string): boolean {
    const course = this.findBySlug(slug);
    return !!course && this.getEnrolledSlugs(ownerKey).includes(course.slug);
  }

  setProgress(slug: string, ownerKey: string, pct: number): void {
    const course = this.findRawBySlug(slug);
    if (!course) return;
    const progress = this.readProgress(ownerKey);
    progress[course.slug] = Math.max(0, Math.min(100, Math.round(pct)));
    localStorage.setItem(this.progressKey(ownerKey), JSON.stringify(progress));
  }

  private canonicalSlug(slug: string): string {
    const aliases: Record<string, string> = {
      'react-developer': 'react-developer-2025',
      'python-data-science': 'data-analysis-python',
      'figma-design-systems': 'figma-masterclass',
    };
    return aliases[slug] ?? slug;
  }

  private findRawBySlug(slug: string | null | undefined): CourseCatalogItem | undefined {
    const canonical = this.canonicalSlug(slug || '');
    return this.courses.find((item) => item.slug === canonical);
  }

  private enrollmentKey(ownerKey: string): string {
    return `formini_enrolled_courses_${ownerKey || 'guest'}`;
  }

  private progressKey(ownerKey: string): string {
    return `formini_course_progress_${ownerKey || 'guest'}`;
  }

  private withDemoCandidateCourses(ownerKey: string, slugs: string[]): string[] {
    if (ownerKey !== 'demo-c-001') return slugs;
    return Array.from(new Set([...slugs, 'machine-learning-az', 'react-developer-2025', 'figma-masterclass']));
  }

  private readProgress(ownerKey: string): Record<string, number> {
    try {
      const value = JSON.parse(localStorage.getItem(this.progressKey(ownerKey)) || '{}');
      const progress = value && typeof value === 'object' ? value : {};
      if (ownerKey === 'demo-c-001') {
        return {
          ...progress,
          'machine-learning-az': 100,
          'react-developer-2025': progress['react-developer-2025'] ?? 64,
          'figma-masterclass': progress['figma-masterclass'] ?? 100,
        };
      }
      return progress;
    } catch {
      return ownerKey === 'demo-c-001' ? {
        'machine-learning-az': 100,
        'react-developer-2025': 64,
        'figma-masterclass': 100,
      } : {};
    }
  }

  private cloneSections(sections: CourseSection[]): CourseSection[] {
    return sections.map((section) => ({
      ...section,
      lessons: section.lessons.map((lesson) => ({ ...lesson })),
    }));
  }
}
