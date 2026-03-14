export const getGlossaryFromGroq = async (text) => {
    const key = import.meta.env.VITE_GROQ_API_KEY;
    const endpoint = "https://api.groq.com/openai/v1/chat/completions";

    const systemPrompt = `
        You are a glossary bot. Given a text, extract 5–10 important or uncommon words or phrases.
        Return them as a JSON object with each term and a one-line explanation. Make sure the returned JSON is valid and well-formed suitable for parsing.
        If the text is too short or doesn't contain enough terms, return an empty object. DO NOT include any additional text or explanations outside the JSON.
        DO NOT wrap the response in markdown code blocks (\`\`\`json). Return pure JSON only.

        Example format:
        {
        "asynchronous": "Operations that occur without blocking the main thread",
        "DOM": "Document Object Model used to represent HTML structure"
        }`;

    const body = {
        model: "mistral-saba-24b",
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: text },
        ],
        temperature: 0.3,
        max_tokens: 512,
        response_format: { type: "json_object" }  // Add this to enforce JSON response
    };

    const res = await fetch(endpoint, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    const data = await res.json();
    
    if (!data?.choices?.[0]?.message?.content) {
        console.error("Groq API error:", data);
        return {};
    }

    try {
        // First try to parse directly
        const parsed = JSON.parse(data.choices[0].message.content);
        return parsed;
    } catch (e) {
        try {
            console.warn("Direct JSON parse failed, trying to clean response:", e);
            // If direct parse fails, try stripping markdown code blocks
            const content = data.choices[0].message.content;
            const jsonString = content.replace(/^```json\n?|\n```$/g, '');
            return JSON.parse(jsonString);
        } catch (e2) {
            console.warn("Failed to parse glossary JSON:", e2);
            return {};
        }
    }
};