// Serverless function to handle Gemini API calls securely
exports.handler = async (event, context) => {
        // Only allow POST requests
        if (event.httpMethod !== "POST") {
                return {
                        statusCode: 405,
                        body: JSON.stringify({ error: "Method not allowed" }),
                };
        }

        try {
                const { prompt } = JSON.parse(event.body);

                if (!prompt) {
                        return {
                                statusCode: 400,
                                body: JSON.stringify({
                                        error: "Prompt is required",
                                }),
                        };
                }

                // API key is securely stored in Netlify environment variables
                const apiKey = process.env.GEMINI_API_KEY;

                if (!apiKey) {
                        return {
                                statusCode: 500,
                                body: JSON.stringify({
                                        error: "API key not configured",
                                }),
                        };
                }

                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

                // Call Gemini API
                const response = await fetch(apiUrl, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                                contents: [
                                        {
                                                parts: [{ text: prompt }],
                                        },
                                ],
                        }),
                });

                if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(
                                `Gemini API Error: ${errorData.error.message}`
                        );
                }

                const result = await response.json();

                // Return successful response
                return {
                        statusCode: 200,
                        headers: {
                                "Content-Type": "application/json",
                                "Access-Control-Allow-Origin": "*",
                        },
                        body: JSON.stringify(result),
                };
        } catch (error) {
                console.error("Error:", error);
                return {
                        statusCode: 500,
                        body: JSON.stringify({
                                error: "Failed to generate description",
                                message: error.message,
                        }),
                };
        }
};
