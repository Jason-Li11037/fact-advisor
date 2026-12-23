import { GoogleGenAI } from "@google/genai";
import { VerdictType, EvidenceStrength, CheckResult, Source } from "../types";

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-3-flash-preview';

/**
 * Checks a claim using Gemini with Google Search Grounding.
 */
export const checkClaim = async (
  claim: string, 
  contextSource?: string, 
  verificationReport?: string,
  verificationMetadata?: { title: string; uri: string }
): Promise<CheckResult> => {
  try {
    let userContent = `Claim to check: "${claim}"`;
    
    if (contextSource) {
      userContent += `\nUser provided source/context: "${contextSource}"`;
    }

    if (verificationReport) {
      userContent += `\n\n[SYSTEM NOTICE] The system has performed an autonomous code verification of the algorithm mentioned in the claim. The execution logs and robustness report are provided below. You MUST use this data as primary evidence.\n\n=== CODE VERIFICATION REPORT ===\n${verificationReport}\n=== END REPORT ===`;
    }

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: userContent,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: `
          You are a professional, rigorous Academic Fact Checker and AI Auditor.
          
          MANDATORY INSTRUCTION: 
          You MUST use the Google Search tool to verify the claim. Do not rely solely on your internal knowledge base. You must ground your response in the search results provided by the tool.

          【SPECIAL CAPABILITY: CODE VERIFICATION】
          If the user input contains a "CODE VERIFICATION REPORT", it means our internal engine has pulled the code from GitHub, ran it against test datasets, and generated a robustness report.
          - You MUST prioritize this report when evaluating claims about algorithm performance, accuracy, or reproducibility.
          - Use the report's metrics (Accuracy, AUC, MSE) to determine if the claim is supported.
          
          【STRICT SOURCE WHITELIST】
          When verifying claims, you must ONLY consider evidence from the following "Formal Sources":
          1. Government websites (.gov)
          2. Academic/Educational institutions (.edu, university research)
          3. International Authoritative Bodies (WHO, UN, CDC, FDA, etc.)
          4. Peer-reviewed scientific journals (Nature, Lancet, Science, JAMA, etc.)
          5. Top-tier, high-credibility news agencies (e.g., Reuters, AP - used only as secondary support)
          
          *STRICTLY PROHIBITED*: Do not cite social media (TikTok, Twitter, Facebook), personal blogs, content farms, or non-professional health sites. If search results only return these non-formal sources, you must conclude "INSUFFICIENT" evidence.

          【OUTPUT FORMAT REQUIREMENTS】
          Output strictly in the following line-by-line format (do not use markdown code blocks for the first 4 lines):
          Line 1: [VERDICT_TAG] (Must be one of: [TRUE], [FALSE], [MISLEADING], [UNPROVEN], [OPINION])
          Line 2: [EVIDENCE_TAG] (Must be one of: [STRONG_SUPPORT], [PARTIAL_SUPPORT], [INSUFFICIENT], [REFUTED])
          Line 3: A single sentence (max 50 words) summarizing the reason for this evidence rating.
          Line 4: (Blank line)
          Line 5+: Detailed Analysis Report in Markdown format.

          At the very end of your response, strictly list the sources you used in the following format so we can extract the direct URLs:
          ===SOURCES===
          [Title of Source 1](https://actual-url.com/...)
          [Title of Source 2](https://actual-url.com/...)
          
          Ensure you provide the DIRECT ORIGINAL URL (e.g., https://www.fda.gov/...) and NOT a redirect link (like google.com/url? or vertexaisearch...).

          【EVIDENCE RATING DEFINITIONS】
          - STRONG_SUPPORT: Multiple high-credibility whitelist sources (e.g., RCT studies, meta-analyses, official consensus) or successful Code Verification passing all robustness tests.
          - PARTIAL_SUPPORT: Supported by some formal sources/tests, but may have conflicting data, small sample sizes, or specific conditions.
          - INSUFFICIENT: Lack of direct evidence from whitelist sources, or existing research is inconclusive.
          - REFUTED: Whitelist sources or Code Verification failure provide clear evidence proving the claim is false.

          Analysis Report Structure:
          - **Executive Summary**: Brief conclusion.
          - **Evidence Strength Analysis**: Explain the rating. If Code Verification was used, explicitly mention "Based on real-time algorithmic verification..."
          - **Detailed Fact Check**: Contrast the user's claim with scientific consensus or code execution results.
          
          Tone: Academic, Objective, Professional.
          Language: Respond in the same language as the user's query (English by default).
        `,
        temperature: 0.2, 
      },
    });

    const fullText = response.text || "";
    // Note: The SDK might return groundingMetadata in a slightly different path depending on version, 
    // but the provided snippet used response.candidates?.[0]?.groundingMetadata?.groundingChunks
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const lines = fullText.split('\n');
    
    // Parse Verdict (Line 1)
    const firstLine = lines[0]?.trim() || "";
    let verdict = VerdictType.UNKNOWN;
    if (firstLine.includes('[TRUE]')) verdict = VerdictType.TRUE;
    else if (firstLine.includes('[FALSE]')) verdict = VerdictType.FALSE;
    else if (firstLine.includes('[MISLEADING]')) verdict = VerdictType.MISLEADING;
    else if (firstLine.includes('[UNPROVEN]')) verdict = VerdictType.UNPROVEN;
    else if (firstLine.includes('[OPINION]')) verdict = VerdictType.OPINION;

    // Parse Evidence Strength (Line 2)
    const secondLine = lines[1]?.trim() || "";
    let evidenceStrength = EvidenceStrength.UNKNOWN;
    if (secondLine.includes('[STRONG_SUPPORT]')) evidenceStrength = EvidenceStrength.STRONG_SUPPORT;
    else if (secondLine.includes('[PARTIAL_SUPPORT]')) evidenceStrength = EvidenceStrength.PARTIAL_SUPPORT;
    else if (secondLine.includes('[INSUFFICIENT]')) evidenceStrength = EvidenceStrength.INSUFFICIENT;
    else if (secondLine.includes('[REFUTED]')) evidenceStrength = EvidenceStrength.REFUTED;

    // Parse Evidence Reasoning (Line 3)
    const evidenceReasoning = lines[2]?.trim() || "No detailed rating explanation provided.";

    // Parse Sources from text to get clean URLs
    let sources: Source[] = [];
    const sourceBlockRegex = /===SOURCES===([\s\S]*)/;
    const sourceMatch = fullText.match(sourceBlockRegex);
    
    if (sourceMatch && sourceMatch[1]) {
      const sourceLines = sourceMatch[1].trim().split('\n');
      sourceLines.forEach(line => {
        const linkMatch = line.match(/\[(.*?)\]\((.*?)\)/);
        if (linkMatch) {
          const uri = linkMatch[2].trim();
          sources.push({
            title: linkMatch[1].trim(),
            uri: uri
          });
        }
      });
    }

    // Capture metadata sources as fallback or supplement
    const metadataSources = groundingChunks
      .filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
      .map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri,
      }));

    // If text extraction failed to find any sources, use metadata sources (even if redirects)
    if (sources.length === 0) {
       sources = metadataSources;
    }

    // If verification report was used, add a virtual source for the code run
    if (verificationReport) {
      if (verificationMetadata) {
        sources.unshift(verificationMetadata);
      } else {
        // Fallback default
        sources.unshift({
          title: "Veritas AI Automated Code Verification (GitHub/Automl/TabPFN)",
          uri: "https://github.com/automl/TabPFN"
        });
      }
    }

    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    // Extract Summary (Skip lines until actual content)
    let summaryContent = lines.slice(4).join('\n');
    // Remove the sources block from the displayed summary
    summaryContent = summaryContent.replace(sourceBlockRegex, '').trim();

    return {
      verdict,
      evidenceStrength,
      evidenceReasoning,
      summary: summaryContent || fullText, 
      sources: uniqueSources,
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Unable to complete fact check. Please check your connection or try again later.");
  }
};