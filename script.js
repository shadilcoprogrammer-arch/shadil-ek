document.addEventListener('DOMContentLoaded', () => {
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const chatArea = document.getElementById('chat-area');
    const messagesContainer = document.getElementById('messages-container');
    const heroSection = document.getElementById('hero-section');
    const activeModelLabel = document.getElementById('active-model-label');

    // ── Model Selector ────────────────────────────────────────────────────────
    let activeModel = 'gemini'; // default

    const modelLabels = {
        gemini: 'Gemini 1.5 Flash',
        pollinations: 'Pollinations AI'
    };

    document.querySelectorAll('.model-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.model-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeModel = btn.dataset.model;
            if (activeModelLabel) {
                activeModelLabel.textContent = modelLabels[activeModel];
            }
        });
    });

    // ── Suggested Prompts ─────────────────────────────────────────────────────
    document.querySelectorAll('.prompt-card').forEach(card => {
        card.addEventListener('click', () => {
            const prompt = card.dataset.prompt;
            userInput.value = prompt;
            handleSend();
        });
    });

    // ── Send Handling ─────────────────────────────────────────────────────────
    sendBtn.addEventListener('click', handleSend);

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    });

    function handleSend() {
        const text = userInput.value.trim();
        if (!text) return;

        // Hide hero section on first message
        if (heroSection.style.display !== 'none') {
            heroSection.style.display = 'none';
            messagesContainer.style.display = 'flex';
            chatArea.style.justifyContent = 'flex-start';
            chatArea.style.paddingTop = '20px';
        }

        // Add user message
        addMessage(text, 'user');

        // Proactive Guidance: If user asks for an image in text mode
        if (activeModel !== 'image' && (text.toLowerCase().includes('generate image') || text.toLowerCase().includes('create image') || text.toLowerCase().includes('draw a') || text.toLowerCase().includes('picture of'))) {
            setTimeout(() => {
                const hintDiv = document.createElement('div');
                hintDiv.className = 'message ai hint-msg';
                hintDiv.innerHTML = `
                    <div class="message-avatar" style="background-color: var(--logo-blue);"><i class="fa-solid fa-lightbulb"></i></div>
                    <div class="message-content">
                        <p>It looks like you want to create an image! Select the <strong>Image AI</strong> model for the best results.</p>
                        <button class="chat-link" id="auto-switch-img" style="background: none; border: none; padding: 0; font-weight: 600; cursor: pointer;">
                            <i class="fa-solid fa-wand-magic-sparkles"></i> Switch to Image AI now
                        </button>
                    </div>
                `;
                messagesContainer.appendChild(hintDiv);
                scrollToBottom();

                document.getElementById('auto-switch-img').addEventListener('click', () => {
                    document.getElementById('btn-image').click();
                    userInput.value = text;
                    hintDiv.remove();
                });
            }, 800);
        }
        
        // Clear input
        userInput.value = '';

        // Show typing indicator
        showTypingIndicator();

        // Get AI response
        setTimeout(() => {
            removeTypingIndicator();
            generateResponse(text);
        }, 1500);
    }

    function addMessage(text, sender, isImage = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        
        if (sender === 'user') {
            avatar.innerHTML = '<i class="fa-solid fa-user"></i>';
        } else {
            // Shadil AI Blue circle
            avatar.style.backgroundColor = 'var(--logo-blue)';
        }

        const content = document.createElement('div');
        content.className = 'message-content';
        
        if (isImage) {
            console.log("Displaying Generated Image:", text);
            content.innerHTML = `
                <div class="image-loading-placeholder" style="padding: 20px; text-align: center; color: var(--text-secondary); font-size: 13px;">
                    <i class="fa-solid fa-wand-magic-sparkles fa-spin"></i> Flux is painting your vision...
                </div>
                <img src="${text}" alt="Generated Image" class="generated-image" style="width: 100%; border-radius: 12px; margin-top: 5px; display: none; transition: opacity 0.5s ease;">
            `;
            
            const img = content.querySelector('img');
            const placeholder = content.querySelector('.image-loading-placeholder');
            
            img.onload = () => {
                placeholder.style.display = 'none';
                img.style.display = 'block';
                
                // Add download and view links
                const actions = document.createElement('div');
                actions.style.display = 'flex';
                actions.style.gap = '15px';
                actions.style.marginTop = '10px';
                
                actions.innerHTML = `
                    <a href="${text}" download="image.jpg" target="_blank" class="chat-link" style="font-size: 12px;">
                        <i class="fa-solid fa-download"></i> Download
                    </a>
                    <a href="${text}" target="_blank" class="chat-link" style="font-size: 12px;">
                        <i class="fa-solid fa-external-link"></i> View Original
                    </a>
                `;
                content.appendChild(actions);
                scrollToBottom();
            };
            
            img.onerror = () => {
                console.error("Image failed to load:", text);
                placeholder.innerHTML = `
                    <div style="color: #ff4d4d; margin-bottom: 10px;">
                        <i class="fa-solid fa-circle-exclamation"></i> Image failed to load in browser.
                    </div>
                    <a href="${text}" target="_blank" class="chat-link" style="font-size: 13px; font-weight: 600;">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> Click here to view generated image
                    </a>
                `;
            };
        } else {
            // Handle basic markdown/formatting
            content.innerHTML = formatText(text);
        }

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        
        messagesContainer.appendChild(messageDiv);
        scrollToBottom();

        // ── Attach Code Block Copy Listeners ──────────────────────────────────
        messageDiv.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const codeElement = btn.parentElement.querySelector('code');
                const codeText = codeElement.innerText;
                
                navigator.clipboard.writeText(codeText).then(() => {
                    const icon = btn.querySelector('i');
                    icon.className = 'fa-solid fa-check';
                    btn.classList.add('copied');
                    
                    setTimeout(() => {
                        icon.className = 'fa-regular fa-copy';
                        btn.classList.remove('copied');
                    }, 2000);
                }).catch(err => {
                    console.error('Failed to copy text: ', err);
                });
            });
        });
    }

    function showTypingIndicator() {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai typing-msg';
        messageDiv.id = 'typing-indicator-msg';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.style.backgroundColor = 'var(--logo-blue)';

        const content = document.createElement('div');
        content.className = 'message-content';
        content.innerHTML = `
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        messagesContainer.appendChild(messageDiv);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator-msg');
        if (indicator) {
            indicator.remove();
        }
    }

    function scrollToBottom() {
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    function formatText(text) {
        // 1. Escape HTML to prevent XSS before we add our own tags
        const escape = (s) => s
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // 2. Code blocks (``` ... ```) - preserve whitespace and add copy button
        text = text.replace(/```[\w]*\n?([\s\S]*?)```/g, (_, code) => {
            const escapedCode = escape(code.trim());
            return `
                <div class="code-block-wrapper">
                    <pre><code>${escapedCode}</code><button class="copy-btn" title="Copy code"><i class="fa-regular fa-copy"></i></button></pre>
                </div>
            `;
        });

        // 3. Inline code (`code`)
        text = text.replace(/`([^`\n]+)`/g, (_, code) =>
            `<code class="inline-code">${escape(code)}</code>`
        );

        // 4. Bold (**text**)
        text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // 5. Italic (*text* or _text_)
        text = text.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>');
        text = text.replace(/_([^_\n]+)_/g, '<em>$1</em>');

        // 6. Headings (## heading)
        text = text.replace(/^### (.+)$/gm, '<h3 class="md-h3">$1</h3>');
        text = text.replace(/^## (.+)$/gm, '<h2 class="md-h2">$1</h2>');
        text = text.replace(/^# (.+)$/gm, '<h1 class="md-h1">$1</h1>');

        // 7. Bullet lists (- item or * item)
        text = text.replace(/^[\-\*] (.+)$/gm, '<li>$1</li>');
        text = text.replace(/(<li>.*<\/li>)/s, (match) => `<ul>${match}</ul>`);

        // 8. Numbered lists (1. item)
        text = text.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

        // 9. Linkify — turn bare URLs into clickable links
        const urlRegex = /(?<!\[)(https?:\/\/[^\s<"']+)/g;
        text = text.replace(urlRegex, (url) => {
            // trim trailing punctuation
            const clean = url.replace(/[.,!?)]+$/, '');
            return `<a href="${clean}" target="_blank" rel="noopener noreferrer" class="chat-link">${clean}</a>`;
        });

        // 10. Line breaks (skip lines inside <pre> blocks)
        text = text.replace(/(?<!>)\n(?!<\/?(pre|ul|li|h[123]))/g, '<br>');

        return text;
    }

    async function generateResponse(query) {
        const endpoints = {
            gemini: '/api/chat',
            pollinations: '/api/chat/pollinations'
        };

        const API_URL = endpoints[activeModel];

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ query })
            });

            const data = await response.json();

            if (!response.ok) {
                console.error("Server Error:", data);
                let errorMsg = data.error || "Oops! Something went wrong.";
                
                if (response.status === 429) {
                    errorMsg = "Gemini is currently overloaded (Too Many Requests). Please switch to **Pollinations AI** using the button above for an uninterrupted experience!";
                }
                
                addMessage(errorMsg, 'ai');
                return;
            }

            if (data.isAsync && data.id) {
                // This is an AI Horde async job, start polling
                pollImageStatus(data.id);
            } else {
                addMessage(data.reply, 'ai', data.isImage);
            }

        } catch (error) {
            console.error("Fetch Error:", error);
            addMessage(`Sorry, I could not reach my backend server. Make sure it is running! Error: ${error.message}`, 'ai');
        }
    }

});
