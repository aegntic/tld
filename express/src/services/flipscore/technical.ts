/**
 * TLD.EXPRESS FlipScore - Technical Scoring Module
 * Weight: 150/1000 points (15%)
 */

import type { TechnicalScore, WhoisData, BacklinkProfile } from '../../types/domain';
import { getExtensionAuthority } from '../../config/constants';

// ============ Technical Score Calculator ============

export async function calculateTechnicalScore(domain: string): Promise<TechnicalScore> {
    const [domainName, extension] = parseDomain(domain);

    const extensionAuthority = scoreExtensionAuthority(extension);
    const domainAge = scoreDomainAge(domain);
    const backlinks = scoreBacklinks(domain);
    const socialSignals = scoreSocialSignals(domain);
    const dnsHealth = scoreDnsHealth(domain);

    const totalScore = extensionAuthority + domainAge + backlinks + socialSignals + dnsHealth;

    const recommendations = generateTechnicalRecommendations({
        extensionAuthority, domainAge, backlinks, socialSignals, dnsHealth,
    });

    return {
        totalScore: Math.min(150, totalScore),
        weight: 0.15,
        breakdown: { extensionAuthority, domainAge, backlinks, socialSignals, dnsHealth },
        whois: getWhoisData(domain),
        backlinkProfile: getBacklinkProfile(domain),
        recommendations,
    };
}

function parseDomain(domain: string): [string, string] {
    const parts = domain.split('.');
    const ext = parts.pop() || 'com';
    return [parts.join('.'), ext];
}

function scoreExtensionAuthority(extension: string): number {
    // 0-35 points: .com > .io > .net
    const authority = getExtensionAuthority(extension);
    return Math.round(authority * 0.35);
}

function scoreDomainAge(domain: string): number {
    // 0-30 points: Older = more valuable (mock)
    return 15; // Default for new domains
}

function scoreBacklinks(domain: string): number {
    // 0-30 points: External link profile (mock)
    return 10;
}

function scoreSocialSignals(domain: string): number {
    // 0-25 points: Social media presence (mock)
    return 10;
}

function scoreDnsHealth(domain: string): number {
    // 0-30 points: Clean DNS, no blacklists
    return 25; // Assume clean
}

function getWhoisData(domain: string): WhoisData {
    return {
        registrar: 'Unknown',
        createdDate: new Date().toISOString(),
        expiresDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        updatedDate: new Date().toISOString(),
        age: 0,
        isPrivate: true,
    };
}

function getBacklinkProfile(domain: string): BacklinkProfile {
    return {
        totalBacklinks: 0,
        referringDomains: 0,
        domainAuthority: 0,
        topSources: [],
    };
}

function generateTechnicalRecommendations(breakdown: Record<string, number>): string[] {
    const recs: string[] = [];
    if (breakdown.extensionAuthority < 25) recs.push('.com domains have highest authority');
    if (breakdown.domainAge < 15) recs.push('Aged domains with history command premium');
    if (recs.length === 0) recs.push('Solid technical foundation');
    return recs;
}
