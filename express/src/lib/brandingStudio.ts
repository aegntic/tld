/**
 * Branding Studio - AI-Powered Brand Asset Generation
 * Generates logos, color palettes, taglines, and brand direction
 */

export interface BrandAssets {
  domain: string;
  logoConcepts: LogoConcept[];
  colorPalette: ColorPalette;
  taglines: string[];
  heroPrompts: HeroPrompt[];
  brandGuidelines: BrandGuidelines;
}

export interface LogoConcept {
  id: string;
  title: string;
  description: string;
  style: 'MINIMALIST' | 'ABSTRACT' | 'ISOMETRIC' | 'TYPOGRAPHY' | 'GEOMETRIC';
  prompt: string;
  watermark: boolean;
  preview?: string;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  neutrals: {
    light: string;
    medium: string;
    dark: string;
  };
  mood: 'MODERN' | 'PLAYFUL' | 'PROFESSIONAL' | 'LUXURY' | 'TECH' | 'ECO';
}

export interface HeroPrompt {
  title: string;
  description: string;
  prompt: string;
  style: string;
  useCase: string;
}

export interface BrandGuidelines {
  typography: {
    primary: string;
    secondary: string;
    weights: number[];
  };
  personality: string[];
  tone: string;
  targetAudience: string[];
  brandValues: string[];
}

export class BrandingStudioGenerator {
  async generateBrandAssets(domain: string): Promise<BrandAssets> {
    const domainName = this.extractDomainName(domain);
    const industry = this.identifyIndustry(domainName);
    const personality = this.analyzePersonality(domainName, industry);

    return {
      domain,
      logoConcepts: await this.generateLogoConcepts(domainName, personality),
      colorPalette: await this.generateColorPalette(personality, industry),
      taglines: await this.generateTaglines(domainName, industry, personality),
      heroPrompts: await this.generateHeroPrompts(domainName, personality),
      brandGuidelines: await this.generateBrandGuidelines(domainName, personality),
    };
  }

  private extractDomainName(domain: string): string {
    return domain.split('.')[0].toLowerCase();
  }

  private identifyIndustry(domainName: string): string {
    const industryMap: { [key: string]: string } = {
      'ai': 'artificial intelligence',
      'tech': 'technology',
      'app': 'mobile applications',
      'cloud': 'cloud computing',
      'data': 'data analytics',
      'cyber': 'cybersecurity',
      'auto': 'automotive',
      'health': 'healthcare',
      'bio': 'biotechnology',
      'green': 'sustainability',
      'solar': 'renewable energy',
      'crypto': 'cryptocurrency',
      'blockchain': 'blockchain',
      'shop': 'e-commerce',
      'store': 'retail',
      'market': 'marketplace',
      'pay': 'fintech',
      'bank': 'banking',
      'game': 'gaming',
      'social': 'social media',
      'video': 'video streaming',
    };

    for (const [keyword, industry] of Object.entries(industryMap)) {
      if (domainName.includes(keyword)) {
        return industry;
      }
    }

    return 'general';
  }

  private analyzePersonality(domainName: string, industry: string): string {
    const personalities: { [key: string]: string } = {
      'ai': 'INNOVATIVE',
      'tech': 'MODERN',
      'luxury': 'PREMIUM',
      'swift': 'FAST',
      'zen': 'CALM',
      'bold': 'CONFIDENT',
      'nova': 'EXPLOSIVE',
      'quantum': 'ADVANCED',
      'fusion': 'INTEGRATED',
      'epic': 'HEROIC',
      'apex': 'PEAK',
      'prime': 'FIRST',
      'elite': 'EXCLUSIVE',
      'ultra': 'EXTREME',
      'mega': 'LARGE',
    };

    for (const [keyword, personality] of Object.entries(personalities)) {
      if (domainName.includes(keyword)) {
        return personality;
      }
    }

    return 'PROFESSIONAL';
  }

  private async generateLogoConcepts(domainName: string, personality: string): Promise<LogoConcept[]> {
    const baseConcepts = this.getLogoStyles(personality);

    return baseConcepts.map((concept, index) => ({
      id: `${domainName}-logo-${index + 1}`,
      title: `${concept.style} Logo for ${domainName}`,
      description: concept.description,
      style: concept.style as LogoConcept['style'],
      prompt: this.generateLogoPrompt(domainName, concept.style, personality),
      watermark: true,
    }));
  }

  private getLogoStyles(personality: string) {
    const styleMap: { [key: string]: any[] } = {
      'MODERN': [
        {
          style: 'MINIMALIST',
          description: 'Clean lines, negative space, contemporary typography'
        },
        {
          style: 'GEOMETRIC',
          description: 'Precise shapes, mathematical proportions, structured design'
        }
      ],
      'INNOVATIVE': [
        {
          style: 'ABSTRACT',
          description: 'Dynamic shapes, forward-thinking concepts, futuristic elements'
        },
        {
          style: 'ISOMETRIC',
          description: '3D perspective, depth, dimensional design elements'
        }
      ],
      'LUXURY': [
        {
          style: 'MINIMALIST',
          description: 'Elegant simplicity, premium spacing, sophisticated typography'
        },
        {
          style: 'TYPOGRAPHY',
          description: 'Custom lettering, refined fonts, typographic focus'
        }
      ],
      'PLAYFUL': [
        {
          style: 'ABSTRACT',
          description: 'Organic shapes, vibrant energy, creative expression'
        },
        {
          style: 'GEOMETRIC',
          description: 'Colorful forms, approachable design, friendly aesthetics'
        }
      ]
    };

    return styleMap[personality] || styleMap['MODERN'];
  }

  private generateLogoPrompt(domainName: string, style: string, personality: string): string {
    const prompts = {
      'MINIMALIST': `minimalist logo design for ${domainName}, clean lines, negative space, modern typography, flat design, vector art, professional corporate identity, white background`,
      'ABSTRACT': `abstract logo concept for ${domainName}, dynamic shapes, creative interpretation, unique visual identity, contemporary art style, professional branding`,
      'ISOMETRIC': `3D isometric logo for ${domainName}, dimensional design, depth perception, modern geometric shapes, professional business identity, clean shadows`,
      'TYPOGRAPHY': `custom typography logo for ${domainName}, modern font design, letter-based identity, professional typography brand, contemporary wordmark`,
      'GEOMETRIC': `geometric logo design for ${domainName}, mathematical precision, structured shapes, modern corporate identity, clean vector art, professional branding`
    };

    return prompts[style as keyof typeof prompts] || prompts['MINIMALIST'];
  }

  private async generateColorPalette(personality: string, industry: string): Promise<ColorPalette> {
    const paletteMap: { [key: string]: ColorPalette } = {
      'INNOVATIVE': {
        primary: '#00F0FF',
        secondary: '#FF6B6B',
        accent: '#4ECDC4',
        neutrals: {
          light: '#F8F9FA',
          medium: '#6C757D',
          dark: '#1A1A1A'
        },
        mood: 'TECH'
      },
      'LUXURY': {
        primary: '#FFD700',
        secondary: '#2C3E50',
        accent: '#E74C3C',
        neutrals: {
          light: '#F8F9FA',
          medium: '#95A5A6',
          dark: '#2C3E50'
        },
        mood: 'LUXURY'
      },
      'MODERN': {
        primary: '#667EEA',
        secondary: '#764BA2',
        accent: '#F093FB',
        neutrals: {
          light: '#FFFFFF',
          medium: '#A0AEC0',
          dark: '#1A202C'
        },
        mood: 'MODERN'
      },
      'PLAYFUL': {
        primary: '#FF6B6B',
        secondary: '#4ECDC4',
        accent: '#45B7D1',
        neutrals: {
          light: '#FFF5F5',
          medium: '#718096',
          dark: '#2D3748'
        },
        mood: 'PLAYFUL'
      }
    };

    return paletteMap[personality] || paletteMap['MODERN'];
  }

  private async generateTaglines(domainName: string, industry: string, personality: string): Promise<string[]> {
    const taglineTemplates = {
      'ai': [
        `${domainName} - Intelligence Redefined`,
        `The Future of AI, Powered by ${domainName}`,
        `${domainName} - Where AI Meets Reality`,
        `Next-Gen AI Solutions with ${domainName}`
      ],
      'tech': [
        `${domainName} - Innovation Delivered`,
        `Technology That Empowers with ${domainName}`,
        `${domainName} - Building Tomorrow`,
        `Where Technology Meets Excellence`
      ],
      'fintech': [
        `${domainName} - Finance Transformed`,
        `Smart Financial Solutions with ${domainName}`,
        `${domainName} - Your Financial Future`,
        `Where Finance Meets Innovation`
      ],
      'general': [
        `${domainName} - Excellence Defined`,
        `Quality That Speaks with ${domainName}`,
        `${domainName} - Beyond Expectations`,
        `Where Quality Meets Innovation`
      ]
    };

    const industryKey = industry.split(' ')[0];
    const baseTaglines = taglineTemplates[industryKey as keyof typeof taglineTemplates] || taglineTemplates['general'];

    // Customize taglines based on personality
    return baseTaglines.map(tagline => {
      if (personality === 'LUXURY') {
        return tagline.replace('Innovation', 'Elegance').replace('Smart', 'Sophisticated');
      }
      if (personality === 'PLAYFUL') {
        return tagline.replace('Excellence', 'Fun').replace('Quality', 'Creativity');
      }
      return tagline;
    });
  }

  private async generateHeroPrompts(domainName: string, personality: string): Promise<HeroPrompt[]> {
    return [
      {
        title: 'Hero Landing Section',
        description: 'Main hero image for the landing page',
        prompt: this.generateHeroPrompt(domainName, personality, 'hero'),
        style: 'Photographic, professional, modern aesthetic',
        useCase: 'Primary website hero banner'
      },
      {
        title: 'Background Pattern',
        description: 'Subtle background pattern or texture',
        prompt: this.generateHeroPrompt(domainName, personality, 'pattern'),
        style: 'Minimalist, abstract, high-resolution',
        useCase: 'Website backgrounds and design elements'
      },
      {
        title: 'Product Showcase',
        description: 'Product or service illustration',
        prompt: this.generateHeroPrompt(domainName, personality, 'product'),
        style: '3D isometric, clean lighting, professional',
        useCase: 'Product pages and marketing materials'
      }
    ];
  }

  private generateHeroPrompt(domainName: string, personality: string, type: string): string {
    const basePersonality = personality.toLowerCase();

    const prompts = {
      'hero': `professional hero image for ${domainName} brand, ${basePersonality} aesthetic, clean modern design, corporate photography style, high resolution, white background`,
      'pattern': `subtle geometric pattern for ${domainName} brand, ${basePersonality} style, minimalist design, abstract shapes, professional business background, vector art`,
      'product': `3D isometric product illustration for ${domainName}, modern ${basePersonality} design, clean lighting, professional rendering, white background, corporate identity`
    };

    return prompts[type as keyof typeof prompts] || prompts['hero'];
  }

  private async generateBrandGuidelines(domainName: string, personality: string): Promise<BrandGuidelines> {
    const typographyMap = {
      'LUXURY': {
        primary: 'Playfair Display',
        secondary: 'Montserrat',
        weights: [300, 400, 600, 700]
      },
      'MODERN': {
        primary: 'Inter',
        secondary: 'Space Mono',
        weights: [400, 500, 600, 700]
      },
      'PLAYFUL': {
        primary: 'Poppins',
        secondary: 'Comic Neue',
        weights: [400, 500, 600, 700]
      },
      'PROFESSIONAL': {
        primary: 'Helvetica Neue',
        secondary: 'Roboto',
        weights: [300, 400, 500, 700]
      }
    };

    const personalityTraits = {
      'LUXURY': ['Elegant', 'Sophisticated', 'Premium', 'Exclusive', 'Timeless'],
      'MODERN': ['Innovative', 'Clean', 'Minimal', 'Forward-thinking', 'Professional'],
      'PLAYFUL': ['Creative', 'Friendly', 'Approachable', 'Fun', 'Energetic'],
      'PROFESSIONAL': ['Reliable', 'Trustworthy', 'Experienced', 'Authoritative', 'Consistent']
    };

    const tones = {
      'LUXURY': 'Elegant and refined, speaking to an audience that appreciates quality and exclusivity',
      'MODERN': 'Clear and confident, appealing to progressive and forward-thinking individuals',
      'PLAYFUL': 'Warm and engaging, creating approachable connections with users',
      'PROFESSIONAL': 'Authoritative and trustworthy, building confidence through expertise'
    };

    const selectedTypography = typographyMap[personality as keyof typeof typographyMap] || typographyMap['PROFESSIONAL'];
    const selectedTraits = personalityTraits[personality as keyof typeof personalityTraits] || personalityTraits['PROFESSIONAL'];
    const selectedTone = tones[personality as keyof typeof tones] || tones['PROFESSIONAL'];

    return {
      typography: selectedTypography,
      personality: selectedTraits,
      tone: selectedTone,
      targetAudience: this.getTargetAudience(personality),
      brandValues: this.getBrandValues(personality)
    };
  }

  private getTargetAudience(personality: string): string[] {
    const audienceMap = {
      'LUXURY': ['High-net-worth individuals', 'Premium market consumers', 'Business executives'],
      'MODERN': ['Tech-savvy professionals', 'Early adopters', 'Design-conscious users'],
      'PLAYFUL': ['Creative professionals', 'Young entrepreneurs', 'Innovation-focused teams'],
      'PROFESSIONAL': ['Corporate clients', 'Business decision-makers', 'Industry professionals']
    };

    return audienceMap[personality as keyof typeof audienceMap] || audienceMap['PROFESSIONAL'];
  }

  private getBrandValues(personality: string): string[] {
    const valuesMap = {
      'LUXURY': ['Excellence', 'Exclusivity', 'Craftsmanship', 'Prestige', 'Innovation'],
      'MODERN': ['Simplicity', 'Innovation', 'Efficiency', 'Quality', 'Progress'],
      'PLAYFUL': ['Creativity', 'Authenticity', 'Community', 'Joy', 'Innovation'],
      'PROFESSIONAL': ['Integrity', 'Expertise', 'Reliability', 'Excellence', 'Trust']
    };

    return valuesMap[personality as keyof typeof valuesMap] || valuesMap['PROFESSIONAL'];
  }
}

export const brandingStudioGenerator = new BrandingStudioGenerator();