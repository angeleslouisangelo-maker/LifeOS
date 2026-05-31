export async function handler(event) {

    try {

        const { prompt } = JSON.parse(event.body);

        const response = await fetch(
            "https://api.openai.com/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    messages: [
                        { role: "user", content: prompt }
                    ]
                })
            }
        );

        const data = await response.json();

        // 🛑 IMPORTANT: always return valid JSON string
        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                reply: data.choices?.[0]?.message?.content || "No response from AI"
            })
        };

    } catch (error) {

        return {
    statusCode: 200,
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        reply: "Hello"
    })
};
    }
}