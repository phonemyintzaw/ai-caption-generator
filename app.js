// DOM element references
const generateBtn = document.getElementById("generateBtn");
const btnText = document.getElementById("btn-text");
const loader = document.getElementById("loader");
const resultText = document.getElementById("resultText");
const copyBtn = document.getElementById("copyBtn");
const copySuccess = document.getElementById("copySuccess");
const productNameInput = document.getElementById("productName");
const productFeaturesInput = document.getElementById("productFeatures");
const toneSelect = document.getElementById("tone");

// Initial state for the copy button
copyBtn.disabled = true;

// --- API Call Logic ---
async function generateDescription() {
        // 1. Get user inputs
        const productName = productNameInput.value.trim();
        const features = productFeaturesInput.value.trim();
        const tone = toneSelect.value;

        // Basic validation
        if (!productName || !features) {
                resultText.textContent =
                        "Please enter a product name and at least one feature to generate a description.";
                resultText.classList.add("text-red-500");
                return;
        }
        resultText.classList.remove("text-red-500");

        // 2. Set UI to loading state
        setLoading(true);
        resultText.textContent = "AI is thinking... please wait.";

        // 3. Construct the prompt for the AI model
        const prompt = `
        Generate a caption to use in my social media post.

        What post is about: "${productName}"
        Keywords: "${features}"
        Desired Tone of Voice: "${tone}"

        The caption should be engaging, catchy and ready to be used in social media posts. Do not include a title or header.
    `;

        // 4. Call the Netlify Function
        try {
                const response = await fetch("/.netlify/functions/generate", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ prompt: prompt }),
                });

                if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(
                                `Error: ${response.status} - ${
                                        errorData.message || errorData.error
                                }`
                        );
                }

                const result = await response.json();

                // 5. Process the response and update the UI
                if (
                        result.candidates &&
                        result.candidates[0].content.parts[0].text
                ) {
                        const generatedText =
                                result.candidates[0].content.parts[0].text;
                        resultText.textContent = generatedText.trim();
                        copyBtn.disabled = false;
                } else {
                        resultText.textContent =
                                "Sorry, the AI could not generate a description. Please try again with different inputs.";
                        copyBtn.disabled = true;
                }
        } catch (error) {
                console.error("Error:", error);
                resultText.textContent = `An error occurred: ${error.message}. Please check the console for details.`;
                copyBtn.disabled = true;
        } finally {
                // 6. Reset UI from loading state
                setLoading(false);
        }
}

// --- UI Helper Functions ---
function setLoading(isLoading) {
        if (isLoading) {
                generateBtn.disabled = true;
                btnText.classList.add("hidden");
                loader.classList.remove("hidden");
        } else {
                generateBtn.disabled = false;
                btnText.classList.remove("hidden");
                loader.classList.add("hidden");
        }
}

function copyToClipboard() {
        if (
                !resultText.textContent ||
                resultText.textContent ===
                        "Your generated description will appear here..."
        )
                return;

        // Using document.execCommand for better compatibility
        const tempTextArea = document.createElement("textarea");
        tempTextArea.value = resultText.textContent;
        document.body.appendChild(tempTextArea);
        tempTextArea.select();

        try {
                document.execCommand("copy");
                // Show "Copied!" feedback
                copySuccess.classList.remove("opacity-0");
                setTimeout(() => {
                        copySuccess.classList.add("opacity-0");
                }, 2000);
        } catch (err) {
                console.error("Failed to copy text: ", err);
        }

        document.body.removeChild(tempTextArea);
}

// --- Event Listeners ---
generateBtn.addEventListener("click", generateDescription);
copyBtn.addEventListener("click", copyToClipboard);