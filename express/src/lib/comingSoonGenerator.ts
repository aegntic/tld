/**
 * Coming Soon Page Generator - Automated Landing Page Creation
 * Generates professional "coming soon" pages with deployment capabilities
 */

import type { BrandAssets } from "./brandingStudio"

export interface ComingSoonPage {
  domain: string
  title: string
  subtitle: string
  description: string
  features: { title: string; description: string }[]
  ctaText: string
  socialLinks: SocialLink[]
  meta: MetaData
  htmlContent: string
  deployment: DeploymentConfig
}

export interface SocialLink {
  platform: "twitter" | "linkedin" | "github" | "email"
  url: string
  visible: boolean
}

export interface MetaData {
  title: string
  description: string
  keywords: string[]
  favicon: string
}

export interface DeploymentConfig {
  vercelConfig: boolean
  githubPages: boolean
  customDomain: string
  analyticsId?: string
}

export class ComingSoonGenerator {
  async generateComingSoonPage(domain: string, brandAssets?: BrandAssets, flipscore?: number): Promise<ComingSoonPage> {
    const domainName = this.extractDomainName(domain)
    const teaserCount = this.generateTeaserCount(flipscore)

    return {
      domain,
      title: `${this.capitalizeFirst(domainName)} - Coming Soon`,
      subtitle: `We found ${teaserCount} perfect buyers for this domain`,
      description: this.generateDescription(domainName, flipscore),
      features: this.generateFeatures(flipscore),
      ctaText: "Get Notified on Launch",
      socialLinks: this.generateSocialLinks(domainName),
      meta: this.generateMetaData(domainName),
      htmlContent: "", // Will be populated by generateHTMLContent
      deployment: {
        vercelConfig: true,
        githubPages: true,
        customDomain: domain,
        analyticsId: undefined,
      },
    }
  }

  async generateHTMLContent(page: ComingSoonPage, brandAssets?: BrandAssets): Promise<string> {
    const colorScheme = brandAssets?.colorPalette || this.getDefaultColorScheme()

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${page.meta.title}</title>
    <meta name="description" content="${page.meta.description}">
    <meta name="keywords" content="${page.meta.keywords.join(", ")}">
    <meta name="favicon" content="${page.meta.favicon}">

    <!-- Open Graph Meta Tags -->
    <meta property="og:title" content="${page.meta.title}">
    <meta property="og:description" content="${page.meta.description}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://${page.domain}">

    <!-- Twitter Card Meta Tags -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${page.meta.title}">
    <meta name="twitter:description" content="${page.meta.description}">

    <style>
        /* Void Luxury Design System */
        :root {
            --primary: ${colorScheme.primary};
            --secondary: ${colorScheme.secondary};
            --accent: ${colorScheme.accent};
            --dark: #0a0a0a;
            --dark-lighter: #1a1a1a;
            --text-primary: #ffffff;
            --text-secondary: #b0b0b0;
            --text-muted: #666666;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: var(--dark);
            color: var(--text-primary);
            min-height: 100vh;
            overflow-x: hidden;
        }

        /* Dot Grid Background */
        .dot-grid {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-image: radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px);
            background-size: 30px 30px;
            opacity: 0.3;
            z-index: -1;
        }

        /* Gradient Background */
        .gradient-bg {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle at 20% 50%, rgba(0,240,255,0.1) 0%, transparent 50%),
                        radial-gradient(circle at 80% 50%, rgba(255,215,0,0.05) 0%, transparent 50%);
            z-index: -2;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
        }

        /* Navigation */
        nav {
            position: fixed;
            top: 0;
            width: 100%;
            background: rgba(10,10,10,0.8);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(255,255,255,0.1);
            z-index: 1000;
        }

        .nav-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem 0;
        }

        .logo {
            font-family: 'JetBrains Mono', monospace;
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--text-primary);
            text-decoration: none;
            letter-spacing: -0.02em;
        }

        .social-links {
            display: flex;
            gap: 1rem;
        }

        .social-link {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.1);
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--text-secondary);
            text-decoration: none;
            transition: all 0.3s ease;
        }

        .social-link:hover {
            background: rgba(255,255,255,0.1);
            color: var(--primary);
            border-color: var(--primary);
            transform: translateY(-2px);
        }

        /* Hero Section */
        .hero {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 6rem 0;
        }

        .hero-content {
            text-align: center;
            max-width: 800px;
        }

        .hero h1 {
            font-family: 'JetBrains Mono', monospace;
            font-size: clamp(3rem, 8vw, 6rem);
            font-weight: 700;
            margin-bottom: 1.5rem;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            letter-spacing: -0.02em;
            line-height: 0.9;
        }

        .hero .subtitle {
            font-size: clamp(1.2rem, 3vw, 1.5rem);
            color: var(--text-secondary);
            margin-bottom: 2rem;
            font-weight: 300;
        }

        .hero .description {
            font-size: 1.1rem;
            color: var(--text-secondary);
            margin-bottom: 3rem;
            line-height: 1.6;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
        }

        /* CTA Button */
        .cta-button {
            display: inline-block;
            padding: 1.2rem 3rem;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: var(--dark);
            text-decoration: none;
            border-radius: 15px;
            font-family: 'JetBrains Mono', monospace;
            font-weight: 700;
            font-size: 1rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(0,240,255,0.3);
        }

        .cta-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 6px 25px rgba(0,240,255,0.4);
        }

        /* Features Section */
        .features {
            padding: 4rem 0;
        }

        .features h2 {
            font-family: 'JetBrains Mono', monospace;
            font-size: 2rem;
            text-align: center;
            margin-bottom: 3rem;
            color: var(--text-primary);
        }

        .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
        }

        .feature-card {
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 20px;
            padding: 2rem;
            text-align: center;
            transition: all 0.3s ease;
        }

        .feature-card:hover {
            background: rgba(255,255,255,0.08);
            border-color: var(--primary);
            transform: translateY(-5px);
        }

        .feature-icon {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1.5rem;
            font-size: 1.5rem;
        }

        .feature-title {
            font-family: 'JetBrains Mono', monospace;
            font-size: 1.2rem;
            font-weight: 600;
            margin-bottom: 1rem;
            color: var(--text-primary);
        }

        .feature-description {
            color: var(--text-secondary);
            line-height: 1.5;
        }

        /* Footer */
        footer {
            background: rgba(10,10,10,0.8);
            border-top: 1px solid rgba(255,255,255,0.1);
            padding: 2rem 0;
            text-align: center;
            margin-top: 4rem;
        }

        .footer-content {
            color: var(--text-muted);
            font-size: 0.9rem;
        }

        .watermark {
            margin-top: 1rem;
            font-size: 0.8rem;
            opacity: 0.7;
        }

        /* Animations */
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .fade-in-up {
            animation: fadeInUp 0.8s ease-out;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
            .hero h1 {
                font-size: 3rem;
            }

            .features-grid {
                grid-template-columns: 1fr;
            }

            .social-links {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="dot-grid"></div>
    <div class="gradient-bg"></div>

    <!-- Navigation -->
    <nav>
        <div class="container">
            <div class="nav-content">
                <a href="#" class="logo">${this.capitalizeFirst(this.extractDomainName(page.domain))}</a>
                ${page.socialLinks
                  .filter((link) => link.visible)
                  .map(
                    (link) =>
                      `<a href="${link.url}" class="social-link" target="_blank">${this.getSocialIcon(link.platform)}</a>`,
                  )
                  .join("")}
            </div>
        </div>
    </nav>

    <!-- Hero Section -->
    <section class="hero">
        <div class="container">
            <div class="hero-content fade-in-up">
                <h1>${this.extractDomainName(page.domain).toUpperCase()}</h1>
                <p class="subtitle">${page.subtitle}</p>
                <p class="description">${page.description}</p>
                <a href="#notify" class="cta-button">${page.ctaText}</a>
            </div>
        </div>
    </section>

    <!-- Features Section -->
    <section class="features" id="features">
        <div class="container">
            <h2>Why ${this.capitalizeFirst(this.extractDomainName(page.domain))}?</h2>
            <div class="features-grid">
                ${page.features
                  .map(
                    (feature, index) => `
                    <div class="feature-card fade-in-up" style="animation-delay: ${index * 0.1}s">
                        <div class="feature-icon">${this.getFeatureIcon(index)}</div>
                        <div class="feature-title">${feature.title}</div>
                        <div class="feature-description">${feature.description}</div>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer>
        <div class="container">
            <div class="footer-content">
                <p>&copy; 2024 ${this.capitalizeFirst(this.extractDomainName(page.domain))}. All rights reserved.</p>
                <div class="watermark">Powered by TLD.EXPRESS 🚀</div>
            </div>
        </div>
    </footer>
</body>
</html>`
  }

  private extractDomainName(domain: string): string {
    return domain.split(".")[0]
  }

  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  private generateTeaserCount(flipscore?: number): number {
    if (!flipscore) return 12
    return Math.round(8 + (flipscore / 10) * 12) // 8-20 based on score
  }

  private generateDescription(domainName: string, flipscore?: number): string {
    const qualityAdjectives =
      flipscore && flipscore > 8 ? "premium" : flipscore && flipscore > 6 ? "valuable" : "strategic"

    return `A ${qualityAdjectives} digital property with exceptional brand potential. We're currently building something extraordinary for ${domainName}.${this.extractExtensionFromDomain(domainName)}. Join the waitlist to be among the first to know when we launch.`
  }

  private generateFeatures(flipscore?: number): { title: string; description: string }[] {
    const baseFeatures = [
      {
        title: "Premium Domain Value",
        description: "High-value digital real estate with strong brand recognition and market potential.",
      },
      {
        title: "Professional Branding",
        description: "Custom-designed brand identity and professional visual assets ready for deployment.",
      },
      {
        title: "Market Analysis",
        description: "Comprehensive market research and competitive analysis informing our development strategy.",
      },
      {
        title: "Growth Potential",
        description: "Scalable business model with multiple revenue streams and expansion opportunities.",
      },
    ]

    if (flipscore && flipscore > 7) {
      baseFeatures.push({
        title: "AI-Powered Intelligence",
        description: "Advanced AI analysis and automated insights for optimal business decisions.",
      })
    }

    return baseFeatures
  }

  private generateSocialLinks(domainName: string): SocialLink[] {
    return [
      {
        platform: "twitter",
        url: `https://twitter.com/${domainName}`,
        visible: false,
      },
      {
        platform: "linkedin",
        url: `https://linkedin.com/company/${domainName}`,
        visible: false,
      },
      {
        platform: "github",
        url: `https://github.com/${domainName}`,
        visible: true,
      },
      {
        platform: "email",
        url: `mailto:contact@${domainName}.com`,
        visible: true,
      },
    ]
  }

  private generateMetaData(domainName: string): MetaData {
    return {
      title: `${this.capitalizeFirst(domainName)} - Coming Soon | TLD.EXPRESS`,
      description: `Get ready for the launch of ${domainName}. A premium digital property with exceptional brand potential. Join the waitlist to be notified when we go live.`,
      keywords: [domainName, "coming soon", "launch", "premium domain", "brand", "digital real estate"],
      favicon: "/favicon.ico",
    }
  }

  private getDefaultColorScheme() {
    return {
      primary: "#00F0FF",
      secondary: "#FFD700",
      accent: "#4ECDC4",
    }
  }

  private getSocialIcon(platform: string): string {
    const icons = {
      twitter: "𝕏",
      linkedin: "in",
      github: "⚡",
      email: "✉",
    }
    return icons[platform as keyof typeof icons] || "🔗"
  }

  private getFeatureIcon(index: number): string {
    const icons = ["💎", "🎯", "📈", "🚀", "⚡"]
    return icons[index % icons.length]
  }

  private extractExtensionFromDomain(domain: string): string {
    const parts = domain.split(".")
    return parts.length > 1 ? parts[1] : "com"
  }
}

export const comingSoonGenerator = new ComingSoonGenerator()
