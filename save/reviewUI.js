/**
 * Review Simulation Modal UI
 */

class ReviewSimulationUI {
    static showReviewModal(carData) {
        const reviews = ReviewGenerator.generateAllReviews(carData);

        const modal = document.createElement('div');
        modal.id = 'review-simulation-modal';
        modal.className = 'review-modal-overlay';
        modal.innerHTML = `
            <div class="review-modal-container">
                <div class="review-modal-header">
                    <div style="display: flex; flex-direction: column; gap: 5px; margin-bottom: 1.5rem;">
                        <input type="text" id="car-name-input" value="${carData.name || 'Untitled Build'}" 
                            placeholder="Enter Car Name..."
                            style="background: rgba(255,255,255,0.05); border: 1px solid #3b82f6; color: white; font-size: 1.8rem; font-weight: bold; padding: 8px 15px; border-radius: 6px; width: 100%; outline: none; box-shadow: 0 0 15px rgba(59, 130, 246, 0.2);">
                        <p style="font-size: 0.95rem; color: #94a3b8; margin: 0; padding-left: 5px;">
                            <span style="color: #10b981; font-weight: bold;">${carData.config.results.hp} HP</span> 
                            | <span style="color: #3b82f6;">${carData.config.engine.type.toUpperCase()}</span>
                            | Build Performance Analysis
                        </p>
                    </div>
                    <div class="rating-bar">
                        <span class="stars">${'⭐'.repeat(Math.round(reviews.overallRating))}</span>
                        <span class="rating-number">${reviews.overallRating.toFixed(1)}/5.0</span>
                        <span class="viral-score">Viral Score: ${reviews.viralScore}/100 🔥</span>
                    </div>
                </div>

                <div class="review-modal-content">
                    ${this.renderTwitterReviews(reviews.twitter)}
                    ${this.renderInstagramReviews(reviews.instagram)}
                    ${this.renderYouTubeReviews(reviews.youtube)}
                    ${this.renderForumReviews(reviews.forum)}
                    ${this.renderArticles(reviews.article)}
                </div>

                <div class="review-modal-footer">
                    <button class="btn-save-car" id="btn-confirm-save">✅ SAVE TO GARAGE</button>
                    <button class="btn-build-again">🔄 BUILD AGAIN</button>
                    <button class="btn-back-menu">❌ DISCARD</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        ReviewSimulationUI.setupEventListeners(carData, modal);
        ReviewSimulationUI.injectStyles();
    }

    static setupEventListeners(carData, modal) {
        modal.querySelector('#btn-confirm-save').addEventListener('click', () => {
            const nameInput = modal.querySelector('#car-name-input');
            const finalName = nameInput ? nameInput.value.trim() : carData.name;

            window.dispatchEvent(new CustomEvent('saveCarConfirmed', {
                detail: { ...carData, name: finalName || 'Untitled Build' }
            }));
            ReviewSimulationUI.closeModal(modal);
        });

        modal.querySelector('.btn-build-again').addEventListener('click', () => {
            ReviewSimulationUI.closeModal(modal);
            window.dispatchEvent(new Event('resetBuilder'));
        });

        modal.querySelector('.btn-back-menu').addEventListener('click', () => {
            confirmAction('Discard Build', 'Are you sure you want to discard this build? It will not be saved.', () => {
                ReviewSimulationUI.closeModal(modal);
                window.dispatchEvent(new Event('backToMenu'));
            });
        });
    }

    static closeModal(modal) {
        if (!modal) return;
        modal.classList.add('fade-out');
        setTimeout(() => modal.remove(), 300);
    }

    static renderTwitterReviews(tweets) {
        if (!tweets.length) return '';
        return `
            <div class="review-section twitter-section">
                <div class="platform-header" style="background: rgba(29, 155, 240, 0.1);">
                    <span class="platform-icon" style="color: #1d9bf0;">𝕏</span>
                    <span class="platform-name" style="color: #1d9bf0;">Twitter / X</span>
                </div>
                <div class="tweets-container">
                    ${tweets.map(tweet => `
                        <div class="tweet-card">
                            <div class="tweet-header">
                                <span class="avatar">${tweet.avatar}</span>
                                <div class="author-info">
                                    <span class="author-name">${tweet.author}</span>
                                    <span class="author-handle">@${tweet.author.toLowerCase().replace(/\s/g, '')}</span>
                                </div>
                                <span class="timestamp">${tweet.timestamp}</span>
                            </div>
                            <div class="tweet-content">${tweet.content}</div>
                            <div class="tweet-stats">
                                <span>❤️ ${(tweet.likes / 1000).toFixed(1)}K</span>
                                <span>🔄 ${(tweet.retweets / 1000).toFixed(1)}K</span>
                                <span>💬 ${(tweet.replies / 1000).toFixed(1)}K</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    static renderInstagramReviews(posts) {
        if (!posts.length) return '';
        return `
            <div class="review-section instagram-section">
                <div class="platform-header" style="background: rgba(225, 48, 108, 0.1);">
                    <span class="platform-icon" style="color: #e1306c;">📷</span>
                    <span class="platform-name" style="color: #e1306c;">Instagram</span>
                </div>
                <div class="instagram-feed">
                    ${posts.map(post => `
                        <div class="instagram-post">
                            <div class="post-header">
                                <div class="author-circle">${post.avatar}</div>
                                <span class="author-name">${post.author}</span>
                                <span class="timestamp">${post.timestamp}</span>
                            </div>
                            <div class="post-image ${post.imageTheme}">📸 CAR_PHOTO.JPG</div>
                            <div class="post-content">
                                <div class="post-caption"><strong>${post.author.toLowerCase().replace(/\s/g, '')}</strong> ${post.content}</div>
                            </div>
                            <div class="post-stats">
                                <span>❤️ ${(post.likes / 1000).toFixed(1)}K likes</span>
                                <span>💬 ${(post.comments / 1000).toFixed(1)}K comments</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    static renderYouTubeReviews(videos) {
        if (!videos.length) return '';
        return `
            <div class="review-section youtube-section">
                <div class="platform-header" style="background: rgba(255, 0, 0, 0.1);">
                    <span class="platform-icon" style="color: #ff0000;">📺</span>
                    <span class="platform-name" style="color: #ff0000;">YouTube</span>
                </div>
                <div class="youtube-feed">
                    ${videos.map(video => `
                        <div class="youtube-card">
                            <div class="youtube-thumbnail">${video.thumbnail}</div>
                            <div class="video-info">
                                <div class="video-title">${video.title}</div>
                                <div class="video-channel">${video.author}</div>
                                <div class="video-stats">
                                    <span>${(video.views / 1000).toFixed(1)}K views</span>
                                    <span>• ${video.timestamp}</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    static renderForumReviews(comments) {
        if (!comments.length) return '';
        return `
            <div class="review-section forum-section">
                <div class="platform-header" style="background: rgba(255, 103, 0, 0.1);">
                    <span class="platform-icon" style="color: #ff6700;">💬</span>
                    <span class="platform-name" style="color: #ff6700;">Car Forum</span>
                </div>
                <div class="forum-thread">
                    ${comments.map(comment => `
                        <div class="forum-comment">
                            <div class="comment-header">
                                <span class="author-avatar">${comment.avatar}</span>
                                <div class="author-details">
                                    <span class="author-name">${comment.author}</span>
                                    <div class="author-badges">
                                        ${(comment.badges || []).map(b => `<span class="badge">${b}</span>`).join('')}
                                    </div>
                                </div>
                                <span class="timestamp">${comment.timestamp}</span>
                            </div>
                            <div class="comment-content">${comment.content}</div>
                            <div class="comment-stats">
                                <span>⬆️ ${comment.upvotes}</span>
                                <span>💬 ${comment.replies} replies</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    static renderArticles(articles) {
        if (!articles.length) return '';
        return `
            <div class="review-section article-section">
                <div class="platform-header" style="background: rgba(16, 185, 129, 0.1);">
                    <span class="platform-icon" style="color: #10b981;">📰</span>
                    <span class="platform-name" style="color: #10b981;">Tech Automotive</span>
                </div>
                <div class="articles-feed">
                    ${articles.map(article => `
                        <div class="article-card">
                            <div class="article-title">${article.title}</div>
                            <div class="article-excerpt">${article.excerpt}</div>
                            <div class="article-meta">
                                <span>By ${article.author}</span>
                                <span>• ${article.readTime}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    static injectStyles() {
        if (document.getElementById('review-modal-styles')) return;
        const styleElement = document.createElement('style');
        styleElement.id = 'review-modal-styles';
        styleElement.textContent = `
            .review-modal-overlay {
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0, 0, 0, 0.9);
                display: flex; justify-content: center; align-items: center;
                z-index: 10000; animation: fadeIn 0.3s ease;
            }
            .review-modal-container {
                width: 90%; max-width: 900px; max-height: 85vh;
                background: #0f172a; border: 1px solid #1e293b; border-radius: 12px;
                display: flex; flex-direction: column; overflow: hidden;
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            }
            .review-modal-header { padding: 2rem; border-bottom: 1px solid #1e293b; }
            .rating-bar { display: flex; align-items: center; gap: 1.5rem; }
            .stars { font-size: 1.5rem; color: #fbbf24; }
            .rating-number { font-size: 1.2rem; font-weight: bold; color: #3b82f6; }
            .viral-score { font-size: 1rem; color: #ef4444; font-weight: bold; }

            .review-modal-content { flex: 1; overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
            .review-section { border: 1px solid #1e293b; border-radius: 10px; overflow: hidden; background: #111827; }
            .platform-header { padding: 0.8rem 1.2rem; display: flex; align-items: center; gap: 1rem; font-weight: bold; font-size: 0.9rem; }
            
            /* Twitter Style */
            .tweets-container { padding: 1rem; display: flex; flex-direction: column; gap: 1rem; }
            .tweet-card { background: rgba(255,255,255,0.03); border-radius: 8px; padding: 1rem; border: 1px solid #1e293b; }
            .tweet-header { display: flex; gap: 0.8rem; margin-bottom: 0.8rem; align-items: center; }
            .avatar { font-size: 1.8rem; }
            .author-name { font-weight: bold; display: block; }
            .author-handle { color: #64748b; font-size: 0.8rem; }
            .tweet-content { line-height: 1.5; color: #e2e8f0; }
            .tweet-stats { display: flex; gap: 1.5rem; margin-top: 1rem; color: #64748b; font-size: 0.85rem; }

            /* Instagram Style */
            .instagram-feed { padding: 1rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem; }
            .instagram-post { border: 1px solid #1e293b; border-radius: 8px; background: #000; overflow: hidden; }
            .post-header { padding: 0.8rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; }
            .author-circle { width: 28px; height: 28px; border-radius: 50%; background: #1e293b; display: flex; align-items: center; justify-content: center; }
            .post-image { aspect-ratio: 1; background: linear-gradient(45deg, #1e293b, #0f172a); display: flex; align-items: center; justify-content: center; font-weight: bold; color: #334155; }
            .post-content { padding: 0.8rem; font-size: 0.85rem; }

            /* YouTube Style */
            .youtube-feed { padding: 1rem; display: flex; flex-direction: column; gap: 1rem; }
            .youtube-card { display: flex; gap: 1rem; background: rgba(255,255,255,0.02); border-radius: 8px; padding: 0.8rem; }
            .youtube-thumbnail { width: 140px; aspect-ratio: 16/9; background: #000; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #1e293b; }
            .video-title { font-weight: bold; margin-bottom: 0.3rem; }
            .video-channel { font-size: 0.85rem; color: #64748b; }
            .video-stats { font-size: 0.8rem; color: #475569; margin-top: 0.5rem; }

            /* Forum Style */
            .forum-thread { padding: 1rem; display: flex; flex-direction: column; gap: 1rem; }
            .forum-comment { padding: 1rem; border-left: 3px solid #3b82f6; background: rgba(255,255,255,0.02); }
            .badge { font-size: 0.65rem; background: #1e3a8a; color: #60a5fa; padding: 2px 6px; border-radius: 4px; margin-right: 5px; }

            .review-modal-footer { padding: 1.5rem 2rem; border-top: 1px solid #1e293b; display: flex; gap: 1rem; }
            .review-modal-footer button { padding: 0.8rem 1.5rem; border-radius: 6px; font-weight: bold; border: none; cursor: pointer; transition: 0.2s; }
            .btn-save-car { background: #10b981; color: white; flex: 2; }
            .btn-build-again { background: #1e293b; color: #94a3b8; flex: 1; }
            .btn-back-menu { background: #ef4444; color: white; flex: 1; }
            
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            .fade-out { opacity: 0; transition: opacity 0.3s; }
        `;
        document.head.appendChild(styleElement);
    }
}

window.ReviewSimulationUI = ReviewSimulationUI;
