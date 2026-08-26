import { GoogleGenAI } from '@google/genai';
import { getAllSchemes, getSchemeById } from './schemeService.js';

let aiClient = null;

/**
 * Lazy initialize Gemini AI client
 */
export function getAiClient() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

/**
 * Handle AI chat inquiries
 * @param {string} message 
 * @param {object} userProfile 
 * @returns {Promise<string>}
 */
export async function generateAiChatReply(message, userProfile) {
  const client = getAiClient();
  const currentActiveSchemes = getAllSchemes(false);

  // Build grounded context
  const schemesContext = currentActiveSchemes.map(s => `
Scheme ID: ${s.id}
Name: ${s.official_name} (${s.short_code})
Ministry: ${s.ministry_department}
Target: ${(s.target_beneficiaries || []).join(', ')}
Key Benefits: ${s.benefits_summary}
Details: ${(s.detailed_benefits || []).join(' | ')}
Max Loan / Subsidy: ${s.max_loan_amount || 'N/A'}, Subsidy: ${s.subsidy_percentage || 'N/A'}, Interest: ${s.interest_subvention || 'Standard'}
Eligibility: Categories: ${(s.eligible_categories || []).join(', ')}, Genders: ${(s.eligible_genders || []).join(', ')}, Disability Specific: ${s.disability_specific}, States: ${(s.applicable_states || []).join(', ')}, Sectors: ${(s.applicable_sectors || []).join(', ')}
Key Documents: ${(s.documents || []).map(d => `${d.name} (${d.purpose})`).join('; ')}
Official Portal: ${s.official_application_url}
Last Verified: ${s.last_verified}
  `).join('\n---\n');

  const userContext = userProfile ? `
User Profile:
- Age: ${userProfile.age || 'Not specified'}, Gender: ${userProfile.gender || 'Not specified'}
- Location: ${userProfile.district || ''}, ${userProfile.state || ''}
- Social Category: ${userProfile.socialCategory || 'General'}, Disability: ${userProfile.disabilityStatus ? 'Yes (Divyangjan)' : 'No'}
- Status: ${userProfile.currentStatus || 'Not specified'}, Stage: ${userProfile.businessStage || 'Not specified'}
- Sector: ${userProfile.businessSector || 'Not specified'}, Enterprise: ${userProfile.enterpriseType || 'Not specified'}
- Needs: ${(userProfile.supportNeeds || []).join(', ')}
- Challenges: ${(userProfile.challenges || []).join(', ')}
  ` : 'No specific user profile filled yet.';

  const systemPrompt = `You are "Ask UdyamSathi", an empathetic, highly knowledgeable AI assistant on the UdyamSathi civic-tech platform for marginalized and underserved Indian entrepreneurs (women, SC/ST, PwD, minorities, rural micro-enterprises).

RULES:
1. Ground your answers ONLY on the verified scheme data provided below.
2. NEVER hallucinate scheme names, loan limits, subsidy percentages, application URLs, or government deadlines.
3. If you do not have verified data for something, clearly state: "I don't have verified information for that specific detail. Please check the official government source."
4. Never claim "Guaranteed approval" or "Guaranteed eligibility". Use terms like "Potentially eligible", "You can apply through...", "Requirements include...".
5. Keep explanations clear, simple, and jargon-free, suitable for entrepreneurs with diverse literacy levels.
6. Provide specific actionable steps and list required documents when asked.

VERIFIED SCHEME DATA:
${schemesContext}

CURRENT USER CONTEXT:
${userContext}
`;

  if (client) {
    try {
      const response = await client.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: message,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3
        }
      });
      return response.text || 'I could not generate an answer at this moment. Please check the scheme details directly.';
    } catch (err) {
      console.error('[AiService] Gemini API call failed:', err);
    }
  }

  // Deterministic Keyword Fallback
  const lowerMsg = message.toLowerCase();
  if (lowerMsg.includes('stand-up') || lowerMsg.includes('stand up') || lowerMsg.includes('suis')) {
    return `**Stand-Up India Scheme (SUIS)** provides bank credit between ₹10 Lakh and ₹1 Crore to Women and SC/ST entrepreneurs for greenfield ventures in manufacturing, services, or trading. Margin money is only 15%, and you can apply on standupmitra.in.`;
  } else if (lowerMsg.includes('vishwakarma') || lowerMsg.includes('artisan') || lowerMsg.includes('craft')) {
    return `**PM Vishwakarma Scheme** is designed for traditional artisans in 18 trades (carpenters, blacksmiths, tailors, potters, cobblers, etc.). You get an official Vishwakarma Certificate & ID, ₹15,000 toolkit e-voucher, ₹500/day training stipend, and collateral-free loan up to ₹3 Lakh at only 5% interest. You can register at your nearest CSC or pmvishwakarma.gov.in.`;
  } else if (lowerMsg.includes('pmegp') || lowerMsg.includes('subsidy')) {
    return `**PMEGP (Prime Minister's Employment Generation Programme)** offers up to 35% capital subsidy in rural areas (25% in urban) for special category entrepreneurs (SC, ST, OBC, Women, PwD, Minorities) on project costs up to ₹50 Lakhs (manufacturing) or ₹20 Lakhs (services). Apply on kviconline.gov.in/pmegpeportal.`;
  } else if (lowerMsg.includes('mudra') || lowerMsg.includes('shishu') || lowerMsg.includes('loan')) {
    return `**Pradhan Mantri MUDRA Yojana (PMMY)** provides collateral-free institutional loans across three tiers: Shishu (up to ₹50,000), Kishore (₹50,000 to ₹5 Lakhs), and Tarun (₹5 Lakhs to ₹20 Lakhs) for micro-enterprises, small shops, and repair units. You can apply on jansamarth.in or at any local bank branch.`;
  } else if (lowerMsg.includes('document') || lowerMsg.includes('papers')) {
    return `For most government entrepreneurship schemes, standard required documents include: (1) Identity & Address Proof (Aadhaar Card, PAN), (2) Category Certificate (if claiming SC/ST/OBC/Minority/PwD benefits), (3) Bank Passbook / 6-month statement, (4) Free Udyam / Udyam Assist registration certificate, and (5) Project Cost Estimate / Quotations.`;
  } else if (lowerMsg.includes('udyam') || lowerMsg.includes('formal') || lowerMsg.includes('register')) {
    return `You can register for free on the official **Udyam Assist Platform (udyamassist.gov.in)** or **Udyam Registration Portal (udyamregistration.gov.in)** without needing GST. It gives you official MSME status and priority access to bank loans and lower interest rates.`;
  }

  return `UdyamSathi helps you identify verified government schemes tailored to your exact profile. You can check your personalized matches in the Top Scheme Matches tab, review the required document checklist for each scheme, and follow the step-by-step roadmap to apply on official portals.`;
}

/**
 * Handle AI Scheme Explainer
 * @param {string} schemeId 
 * @param {object} userProfile 
 * @returns {Promise<string>}
 */
export async function generateAiSchemeExplanation(schemeId, userProfile) {
  const targetScheme = getSchemeById(schemeId);
  if (!targetScheme) {
    throw new Error('Scheme not found');
  }

  const client = getAiClient();
  if (client) {
    try {
      const prompt = `Provide a concise, jargon-free, encouraging 3-point explanation for an Indian entrepreneur on why "${targetScheme.official_name}" is beneficial for them, what crucial documents they should get ready, and what their very first step should be.
User Profile: ${JSON.stringify(userProfile || {})}
Scheme Details: ${JSON.stringify(targetScheme)}`;

      const response = await client.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction: 'You are an expert civic-tech counselor explaining government benefits in simple, supportive terms.'
        }
      });

      return response.text || `**Key Highlights for ${targetScheme.short_code}:**\n\n1. **Core Benefit**: ${targetScheme.benefits_summary}\n2. **Preparedness**: Have your Aadhaar and bank account ready.\n3. **Action**: Visit ${targetScheme.official_application_url}.`;
    } catch (err) {
      console.error('[AiService] Gemini explanation failed:', err);
    }
  }

  return `**Key Highlights for ${targetScheme.short_code}:**\n\n1. **Core Benefit**: ${targetScheme.benefits_summary}\n2. **Preparedness**: Make sure your Aadhaar, bank passbook, and category certificates are handy.\n3. **First Action**: Check the application roadmap and proceed to the official portal: ${targetScheme.official_application_url}.`;
}
