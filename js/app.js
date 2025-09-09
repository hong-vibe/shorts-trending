/**
 * K-Shorts Trending Hub 메인 애플리케이션
 * YouTube Data API를 사용하여 한국의 인기 쇼츠 영상을 표시합니다.
 */

class KShortsApp {
    constructor() {
        this.youtubeAPI = new YouTubeAPI();
        this.currentTheme = localStorage.getItem('theme') || 'light';
        
        // DOM 요소들
        this.elements = {
            loadingIndicator: document.getElementById('loadingIndicator'),
            errorMessage: document.getElementById('errorMessage'),
            videosGrid: document.getElementById('videosGrid'),
            apiKeySection: document.getElementById('apiKeySection'),
            themeToggle: document.getElementById('themeToggle'),
            retryBtn: document.getElementById('retryBtn'),
            apiKeyInput: document.getElementById('apiKeyInput'),
            saveApiKey: document.getElementById('saveApiKey')
        };

        this.init();
    }

    /**
     * 애플리케이션을 초기화합니다.
     */
    init() {
        this.setupEventListeners();
        this.applyTheme();
        this.checkApiKey();
    }

    /**
     * 이벤트 리스너를 설정합니다.
     */
    setupEventListeners() {
        // 테마 토글
        this.elements.themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });

        // 재시도 버튼
        this.elements.retryBtn.addEventListener('click', () => {
            this.loadTrendingVideos();
        });

        // API 키 저장
        this.elements.saveApiKey.addEventListener('click', () => {
            this.saveApiKey();
        });

        // API 키 입력 필드에서 Enter 키 처리
        this.elements.apiKeyInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveApiKey();
            }
        });

        // 윈도우 리사이즈 이벤트 (반응형 처리)
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // 페이지 로드 완료 후 자동으로 영상 로드 (API 키가 있는 경우에만)
        window.addEventListener('load', () => {
            // checkApiKey()에서 이미 처리하므로 여기서는 추가 처리하지 않음
        });
    }

    /**
     * API 키 상태를 확인하고 UI를 업데이트합니다.
     */
    checkApiKey() {
        console.log('API 키 확인 중...', this.youtubeAPI.hasApiKey());
        if (this.youtubeAPI.hasApiKey()) {
            console.log('API 키가 있습니다. 영상을 로드합니다.');
            this.hideApiKeySection();
            this.loadTrendingVideos();
        } else {
            console.log('API 키가 없습니다. API 키 입력 섹션을 표시합니다.');
            this.showApiKeySection();
        }
    }

    /**
     * API 키를 저장합니다.
     */
    saveApiKey() {
        const apiKey = this.elements.apiKeyInput.value.trim();
        
        if (!apiKey) {
            this.showNotification('API 키를 입력해주세요.', 'error');
            return;
        }

        this.youtubeAPI.setApiKey(apiKey);
        this.hideApiKeySection();
        this.showNotification('API 키가 저장되었습니다.', 'success');
        this.loadTrendingVideos();
    }

    /**
     * API 키 섹션을 표시합니다.
     */
    showApiKeySection() {
        this.elements.apiKeySection.classList.remove('hidden');
        this.elements.videosGrid.classList.add('hidden');
        this.elements.errorMessage.classList.add('hidden');
        this.elements.loadingIndicator.classList.add('hidden');
    }

    /**
     * API 키 섹션을 숨깁니다.
     */
    hideApiKeySection() {
        this.elements.apiKeySection.classList.add('hidden');
    }

    /**
     * 인기 쇼츠 영상을 로드합니다.
     */
    async loadTrendingVideos() {
        // API 키가 없으면 API 키 입력 섹션을 표시
        if (!this.youtubeAPI.hasApiKey()) {
            this.showApiKeySection();
            return;
        }

        this.showLoading();
        
        try {
            console.log('영상 로드 시작...');
            const videos = await this.youtubeAPI.getTrendingVideos();
            console.log('로드된 영상:', videos);
            
            if (videos.length === 0) {
                this.showError('인기 쇼츠 영상을 찾을 수 없습니다. 잠시 후 다시 시도해주세요.');
                return;
            }

            this.displayVideos(videos);
            this.hideLoading();
            
        } catch (error) {
            console.error('영상 로드 오류:', error);
            let errorMessage = '영상을 불러오는 중 오류가 발생했습니다.';
            
            if (error.message.includes('API 키')) {
                errorMessage = 'API 키가 유효하지 않습니다. 다시 확인해주세요.';
            } else if (error.message.includes('403')) {
                errorMessage = 'API 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.';
            } else if (error.message.includes('400')) {
                errorMessage = '잘못된 요청입니다. API 키를 확인해주세요.';
            }
            
            this.showError(errorMessage);
        }
    }

    /**
     * 로딩 인디케이터를 표시합니다.
     */
    showLoading() {
        this.elements.loadingIndicator.classList.remove('hidden');
        this.elements.errorMessage.classList.add('hidden');
        this.elements.videosGrid.classList.add('hidden');
        this.elements.apiKeySection.classList.add('hidden');
    }

    /**
     * 로딩 인디케이터를 숨깁니다.
     */
    hideLoading() {
        this.elements.loadingIndicator.classList.add('hidden');
    }

    /**
     * 에러 메시지를 표시합니다.
     * @param {string} message - 에러 메시지
     */
    showError(message) {
        this.elements.errorMessage.classList.remove('hidden');
        this.elements.loadingIndicator.classList.add('hidden');
        this.elements.videosGrid.classList.add('hidden');
        this.elements.apiKeySection.classList.add('hidden');
        
        // 에러 메시지 업데이트
        const errorText = this.elements.errorMessage.querySelector('.error-text');
        if (errorText) {
            errorText.textContent = message;
        }
    }

    /**
     * 영상 목록을 표시합니다.
     * @param {Array} videos - 영상 배열
     */
    displayVideos(videos) {
        this.elements.videosGrid.innerHTML = '';
        
        videos.forEach((video, index) => {
            const videoCard = this.createVideoCard(video, index + 1);
            this.elements.videosGrid.appendChild(videoCard);
        });

        this.elements.videosGrid.classList.remove('hidden');
        this.elements.loadingIndicator.classList.add('hidden');
        this.elements.errorMessage.classList.add('hidden');
        this.elements.apiKeySection.classList.add('hidden');

        // 애니메이션 효과 추가
        this.animateVideoCards();
    }

    /**
     * 영상 카드를 생성합니다.
     * @param {Object} video - 영상 정보
     * @param {number} rank - 순위
     * @returns {HTMLElement} 영상 카드 요소
     */
    createVideoCard(video, rank) {
        const card = document.createElement('div');
        card.className = 'video-card fade-in';
        card.style.animationDelay = `${rank * 0.1}s`;

        const formattedVideo = this.youtubeAPI.formatVideoForCard(video);
        
        card.innerHTML = `
            <div class="video-thumbnail">
                <img src="${formattedVideo.thumbnailUrl}" 
                     alt="${formattedVideo.title}" 
                     loading="lazy"
                     onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjU3MCIgdmlld0JveD0iMCAwIDMyMCA1NzAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMjAiIGhlaWdodD0iNTcwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xNDAgMjg1TDE4MCAzMTVMMTQwIDM0NVYyODVaIiBmaWxsPSIjOTk5Ii8+Cjx0ZXh0IHg9IjE2MCIgeT0iMzAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNjY2IiBmb250LXNpemU9IjE0Ij5JbWFnZSBub3QgZm91bmQ8L3RleHQ+Cjwvc3ZnPg=='">
                <div class="video-duration">${this.formatDuration(formattedVideo.duration)}</div>
            </div>
            <div class="video-info">
                <h3 class="video-title">${this.escapeHtml(formattedVideo.title)}</h3>
                <p class="video-channel">${this.escapeHtml(formattedVideo.channelTitle)}</p>
                <div class="video-stats">
                    <span class="view-count">${formattedVideo.viewCount}회</span>
                    <span class="rank">#${rank}</span>
                </div>
            </div>
        `;

        // 클릭 이벤트 추가
        card.addEventListener('click', () => {
            this.openVideo(formattedVideo.videoUrl);
        });

        // 키보드 접근성
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `${formattedVideo.title} - ${formattedVideo.channelTitle}`);

        card.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.openVideo(formattedVideo.videoUrl);
            }
        });

        return card;
    }

    /**
     * 영상을 새 탭에서 엽니다.
     * @param {string} videoUrl - 영상 URL
     */
    openVideo(videoUrl) {
        window.open(videoUrl, '_blank', 'noopener,noreferrer');
    }

    /**
     * 영상 카드 애니메이션을 적용합니다.
     */
    animateVideoCards() {
        const cards = this.elements.videosGrid.querySelectorAll('.video-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    /**
     * 테마를 토글합니다.
     */
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        localStorage.setItem('theme', this.currentTheme);
    }

    /**
     * 테마를 적용합니다.
     */
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        
        const themeIcon = this.elements.themeToggle.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = this.currentTheme === 'light' ? '🌙' : '☀️';
        }
    }

    /**
     * 윈도우 리사이즈를 처리합니다.
     */
    handleResize() {
        // 반응형 그리드 재계산
        const cards = this.elements.videosGrid.querySelectorAll('.video-card');
        cards.forEach(card => {
            card.style.animation = 'none';
            card.offsetHeight; // 강제 리플로우
            card.style.animation = null;
        });
    }

    /**
     * 알림을 표시합니다.
     * @param {string} message - 알림 메시지
     * @param {string} type - 알림 타입 (success, error, info)
     */
    showNotification(message, type = 'info') {
        // 기존 알림 제거
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // 스타일 적용
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            backgroundColor: type === 'error' ? '#ff4444' : type === 'success' ? '#00aa00' : '#2196f3'
        });

        document.body.appendChild(notification);

        // 애니메이션
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // 자동 제거
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }

    /**
     * HTML을 이스케이프합니다.
     * @param {string} text - 이스케이프할 텍스트
     * @returns {string} 이스케이프된 텍스트
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 초 단위 시간을 포맷팅합니다.
     * @param {number} seconds - 초 단위 시간
     * @returns {string} 포맷팅된 시간
     */
    formatDuration(seconds) {
        if (seconds < 60) {
            return `${seconds}초`;
        } else {
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            return remainingSeconds > 0 ? `${minutes}분 ${remainingSeconds}초` : `${minutes}분`;
        }
    }
}

// 애플리케이션 초기화
document.addEventListener('DOMContentLoaded', () => {
    new KShortsApp();
});

// 서비스 워커 등록 (PWA 지원)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// 오프라인 상태 감지
window.addEventListener('online', () => {
    console.log('온라인 상태로 복구됨');
});

window.addEventListener('offline', () => {
    console.log('오프라인 상태');
});

// 에러 핸들링
window.addEventListener('error', (event) => {
    console.error('전역 에러:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('처리되지 않은 Promise 거부:', event.reason);
    event.preventDefault();
});
