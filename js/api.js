/**
 * YouTube Data API v3 연동 모듈
 * 한국 지역의 인기 쇼츠 영상을 조회하는 기능을 제공합니다.
 */

class YouTubeAPI {
    constructor() {
        this.apiKey = null;
        this.baseURL = 'https://www.googleapis.com/youtube/v3';
        this.regionCode = 'KR';
        this.maxResults = 100; // 더 많은 결과를 가져와서 60초 이하 필터링
        this.videoCategoryId = '20'; // Gaming 카테고리 (Shorts가 많이 포함됨)
        
        // API 키를 localStorage에서 로드
        this.loadApiKey();
    }

    /**
     * localStorage에서 API 키를 로드합니다.
     */
    loadApiKey() {
        const savedApiKey = localStorage.getItem('youtube_api_key');
        if (savedApiKey) {
            this.apiKey = savedApiKey;
        }
    }

    /**
     * API 키를 저장합니다.
     * @param {string} apiKey - YouTube Data API 키
     */
    setApiKey(apiKey) {
        this.apiKey = apiKey;
        localStorage.setItem('youtube_api_key', apiKey);
    }

    /**
     * API 키가 설정되어 있는지 확인합니다.
     * @returns {boolean} API 키 설정 여부
     */
    hasApiKey() {
        return this.apiKey && this.apiKey.trim() !== '';
    }

    /**
     * 한국 지역의 인기 영상을 조회합니다.
     * @returns {Promise<Array>} 영상 정보 배열
     */
    async getTrendingVideos() {
        if (!this.hasApiKey()) {
            throw new Error('API 키가 설정되지 않았습니다.');
        }

        try {
            console.log('인기 영상 조회 시작...');
            
            // 1단계: 인기 영상 목록 조회 (이미 모든 정보 포함)
            const trendingVideos = await this.fetchTrendingVideos();
            console.log('조회된 영상 수:', trendingVideos.length);
            
            // 2단계: 60초 이하 영상만 필터링
            const shortsVideos = trendingVideos.filter(video => this.isShortsVideo(video));
            console.log('쇼츠 영상 수:', shortsVideos.length);
            
            // 3단계: 쇼츠가 없으면 일반 영상도 포함
            let finalVideos = shortsVideos;
            if (shortsVideos.length < 5) {
                console.log('쇼츠 영상이 부족하여 일반 영상도 포함합니다.');
                finalVideos = trendingVideos; // 모든 영상 포함
            }
            
            // 4단계: 조회수 기준으로 정렬하고 TOP 10 반환
            const topVideos = finalVideos
                .sort((a, b) => parseInt(b.statistics.viewCount) - parseInt(a.statistics.viewCount))
                .slice(0, 10);
            
            console.log('최종 선택된 영상 수:', topVideos.length);
            return topVideos;

        } catch (error) {
            console.error('인기 영상 조회 중 오류 발생:', error);
            throw error;
        }
    }

    /**
     * 인기 영상 목록을 조회합니다.
     * @returns {Promise<Array>} 영상 배열
     */
    async fetchTrendingVideos() {
        const url = `${this.baseURL}/videos`;
        const params = new URLSearchParams({
            part: 'snippet,statistics,contentDetails',
            chart: 'mostPopular',
            regionCode: this.regionCode,
            maxResults: this.maxResults,
            key: this.apiKey
        });

        console.log('API 요청 URL:', `${url}?${params}`);
        const response = await this.makeRequest(`${url}?${params}`);
        
        if (!response.items || response.items.length === 0) {
            throw new Error('인기 영상을 찾을 수 없습니다.');
        }

        console.log('API 응답:', response);
        return response.items;
    }

    /**
     * 영상 상세 정보를 조회합니다.
     * @param {Array} videos - 영상 배열
     * @returns {Promise<Array>} 상세 정보가 포함된 영상 배열
     */
    async fetchVideoDetails(videos) {
        const videoIds = videos.map(video => video.id).join(',');
        const url = `${this.baseURL}/videos`;
        const params = new URLSearchParams({
            part: 'snippet,statistics,contentDetails',
            id: videoIds,
            key: this.apiKey
        });

        const response = await this.makeRequest(`${url}?${params}`);
        return response.items || [];
    }

    /**
     * 영상이 쇼츠(60초 이하)인지 확인합니다.
     * @param {Object} video - 영상 객체
     * @returns {boolean} 쇼츠 여부
     */
    isShortsVideo(video) {
        if (!video.contentDetails || !video.contentDetails.duration) {
            console.log('영상에 duration 정보가 없음:', video.id);
            return false;
        }

        const duration = video.contentDetails.duration;
        const seconds = this.parseDuration(duration);
        
        console.log(`영상 ${video.id} - 제목: ${video.snippet.title}, 길이: ${seconds}초`);
        
        // 60초 이하인 영상만 쇼츠로 간주 (세로 비율 조건 완화)
        return seconds <= 60;
    }

    /**
     * ISO 8601 duration 형식을 초 단위로 변환합니다.
     * @param {string} duration - ISO 8601 duration (예: PT1M30S)
     * @returns {number} 초 단위 시간
     */
    parseDuration(duration) {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 0;

        const hours = parseInt(match[1] || 0);
        const minutes = parseInt(match[2] || 0);
        const seconds = parseInt(match[3] || 0);

        return hours * 3600 + minutes * 60 + seconds;
    }

    /**
     * 영상이 세로 비율(9:16)인지 확인합니다.
     * @param {Object} video - 영상 객체
     * @returns {boolean} 세로 비율 여부
     */
    isVerticalVideo(video) {
        if (!video.snippet || !video.snippet.thumbnails) {
            return false;
        }

        // 썸네일의 가로세로 비율을 확인
        const thumbnail = video.snippet.thumbnails.medium || video.snippet.thumbnails.default;
        if (!thumbnail) return false;

        // 세로 비율(9:16)인지 확인 (약간의 오차 허용)
        const aspectRatio = thumbnail.width / thumbnail.height;
        return aspectRatio < 0.7; // 9:16 = 0.5625, 여유를 두고 0.7 미만
    }

    /**
     * HTTP 요청을 수행합니다.
     * @param {string} url - 요청 URL
     * @returns {Promise<Object>} 응답 데이터
     */
    async makeRequest(url) {
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(this.getErrorMessage(response.status, errorData));
            }

            return await response.json();
        } catch (error) {
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('네트워크 연결을 확인해주세요.');
            }
            throw error;
        }
    }

    /**
     * HTTP 상태 코드에 따른 에러 메시지를 반환합니다.
     * @param {number} status - HTTP 상태 코드
     * @param {Object} errorData - 에러 데이터
     * @returns {string} 에러 메시지
     */
    getErrorMessage(status, errorData) {
        switch (status) {
            case 400:
                return '잘못된 요청입니다. API 키를 확인해주세요.';
            case 401:
                return 'API 키가 유효하지 않습니다.';
            case 403:
                if (errorData.error && errorData.error.message) {
                    return `API 접근이 거부되었습니다: ${errorData.error.message}`;
                }
                return 'API 사용량이 초과되었거나 접근이 제한되었습니다.';
            case 404:
                return '요청한 리소스를 찾을 수 없습니다.';
            case 429:
                return 'API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.';
            case 500:
                return '서버 내부 오류가 발생했습니다.';
            case 503:
                return '서비스를 일시적으로 사용할 수 없습니다.';
            default:
                return `요청 처리 중 오류가 발생했습니다. (상태 코드: ${status})`;
        }
    }

    /**
     * 조회수를 포맷팅합니다.
     * @param {string} viewCount - 조회수 문자열
     * @returns {string} 포맷팅된 조회수
     */
    formatViewCount(viewCount) {
        const count = parseInt(viewCount);
        if (isNaN(count)) return '0';

        if (count >= 100000000) {
            return (count / 100000000).toFixed(1) + '억';
        } else if (count >= 10000) {
            return (count / 10000).toFixed(1) + '만';
        } else if (count >= 1000) {
            return (count / 1000).toFixed(1) + '천';
        } else {
            return count.toString();
        }
    }

    /**
     * 영상 URL을 생성합니다.
     * @param {string} videoId - 영상 ID
     * @returns {string} YouTube 영상 URL
     */
    getVideoUrl(videoId) {
        return `https://www.youtube.com/watch?v=${videoId}`;
    }

    /**
     * 영상 썸네일 URL을 생성합니다.
     * @param {Object} thumbnails - 썸네일 객체
     * @param {string} quality - 썸네일 품질 (default, medium, high, standard, maxres)
     * @returns {string} 썸네일 URL
     */
    getThumbnailUrl(thumbnails, quality = 'medium') {
        if (!thumbnails) return '';
        
        const thumbnail = thumbnails[quality] || 
                         thumbnails.standard || 
                         thumbnails.high || 
                         thumbnails.medium || 
                         thumbnails.default;
        
        return thumbnail ? thumbnail.url : '';
    }

    /**
     * 영상 정보를 카드 표시용으로 포맷팅합니다.
     * @param {Object} video - 영상 객체
     * @returns {Object} 포맷팅된 영상 정보
     */
    formatVideoForCard(video) {
        return {
            id: video.id,
            title: video.snippet.title,
            channelTitle: video.snippet.channelTitle,
            viewCount: this.formatViewCount(video.statistics.viewCount),
            thumbnailUrl: this.getThumbnailUrl(video.snippet.thumbnails),
            videoUrl: this.getVideoUrl(video.id),
            publishedAt: video.snippet.publishedAt,
            duration: this.parseDuration(video.contentDetails.duration)
        };
    }
}

// CORS 문제 해결을 위한 개발 환경 설정 안내
/*
개발 환경에서 CORS 문제를 해결하는 방법:

1. Live Server 확장 프로그램 사용 (VS Code)
   - VS Code에서 Live Server 확장 프로그램 설치
   - index.html 파일에서 우클릭 → "Open with Live Server"

2. Python 간단한 HTTP 서버
   - 터미널에서 프로젝트 폴더로 이동
   - Python 3: python -m http.server 8000
   - Python 2: python -m SimpleHTTPServer 8000
   - 브라우저에서 http://localhost:8000 접속

3. Node.js http-server
   - npm install -g http-server
   - 프로젝트 폴더에서 http-server 실행
   - 브라우저에서 http://localhost:8080 접속

4. Chrome CORS 비활성화 (권장하지 않음)
   - chrome.exe --user-data-dir="C:/Chrome dev session" --disable-web-security

5. 프록시 서버 사용
   - CORS Anywhere: https://cors-anywhere.herokuapp.com/
   - 또는 자체 프록시 서버 구축

주의: 프로덕션 환경에서는 반드시 서버 사이드에서 API 호출을 처리해야 합니다.
*/
