document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const videoPrompt = document.getElementById('videoPrompt');
    const videoDuration = document.getElementById('videoDuration');
    const videoResolution = document.getElementById('videoResolution');
    const generateBtn = document.getElementById('generateBtn');
    const previewContainer = document.getElementById('previewContainer');
    const statusContainer = document.getElementById('statusContainer');
    const downloadBtn = document.getElementById('downloadBtn');
    const regenerateBtn = document.getElementById('regenerateBtn');
    
    // 获取风格选择相关元素
    const styleOptions = document.querySelectorAll('.style-option');
    const audioOptions = document.querySelectorAll('.audio-option');
    const audioPreviewBtns = document.querySelectorAll('.audio-preview-btn');
    
    // 示例视频URL（在实际应用中，这会是API返回的视频URL）
    const sampleVideoUrl = 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4';
    
    // 示例音频URL（用于音频预览功能）
    const sampleAudioUrls = {
        'soft': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        'upbeat': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        'dramatic': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        'none': null
    };
    
    // 当前选中的音频元素
    let activeAudio = null;
    
    // 风格选择处理
    styleOptions.forEach(option => {
        option.addEventListener('click', function() {
            // 移除其他选项的选中状态
            styleOptions.forEach(opt => opt.classList.remove('selected'));
            // 添加当前选项的选中状态
            this.classList.add('selected');
        });
    });
    
    // 默认选中第一个风格
    if (styleOptions.length > 0) {
        styleOptions[0].classList.add('selected');
    }
    
    // 图片加载失败处理
    document.querySelectorAll('.style-image').forEach(img => {
        // 监听图片加载失败事件
        img.addEventListener('error', function() {
            // 找到对应的备选图片
            const fallbackImg = this.nextElementSibling;
            if (fallbackImg && fallbackImg.classList.contains('style-image-fallback')) {
                // 显示备选图片
                fallbackImg.style.display = 'block';
                // 隐藏主图片
                this.style.display = 'none';
            } else {
                // 如果没有备选图片，显示错误背景
                const previewContainer = this.closest('.style-preview');
                if (previewContainer) {
                    const errorOverlay = previewContainer.querySelector('::after');
                    // 由于伪元素不能通过JS直接访问，我们添加一个class来触发错误样式
                    previewContainer.classList.add('image-error');
                }
            }
        });
    });
    
    // 为写实风格的备选图片添加加载逻辑
    const realisticImg = document.querySelector('.style-option[data-style="realistic"] .style-image');
    const realisticFallback = document.querySelector('.style-option[data-style="realistic"] .style-image-fallback');
    
    if (realisticImg && realisticFallback) {
        // 检查主图片是否能加载
        const testImg = new Image();
        testImg.src = realisticImg.src;
        
        testImg.onload = function() {
            // 主图片加载成功，保持原样
            realisticFallback.style.display = 'none';
        };
        
        testImg.onerror = function() {
            // 主图片加载失败，显示备选图片
            realisticImg.style.display = 'none';
            realisticFallback.style.display = 'block';
        };
    }
    
    // 音频选择处理
    audioOptions.forEach(option => {
        option.addEventListener('click', function() {
            // 移除其他选项的选中状态
            audioOptions.forEach(opt => opt.classList.remove('selected'));
            // 添加当前选项的选中状态
            this.classList.add('selected');
            
            // 停止当前播放的音频
            if (activeAudio) {
                activeAudio.pause();
                activeAudio.currentTime = 0;
                // 重置预览按钮状态
                const prevPreviewBtn = document.querySelector('.audio-preview-btn.playing');
                if (prevPreviewBtn) {
                    prevPreviewBtn.classList.remove('playing');
                    prevPreviewBtn.innerHTML = '<i class="fas fa-play"></i>';
                }
            }
        });
    });
    
    // 默认选中第一个音频
    if (audioOptions.length > 0) {
        audioOptions[0].classList.add('selected');
    }
    
    // 音频预览功能
    audioPreviewBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation(); // 防止触发选项点击
            
            const audioType = this.getAttribute('data-audio');
            const audioUrl = sampleAudioUrls[audioType];
            
            // 如果选择了无背景音乐，则直接返回
            if (audioType === 'none') {
                return;
            }
            
            // 获取页面中已有的音频元素
            const audioPlayer = document.getElementById('audioPreviewPlayer');
            
            // 切换播放状态
            if (this.classList.contains('playing')) {
                // 停止播放
                if (audioPlayer) {
                    audioPlayer.pause();
                    audioPlayer.currentTime = 0;
                }
                this.classList.remove('playing');
                this.innerHTML = '<i class="fas fa-play"></i>';
            } else {
                // 停止当前播放的音频
                const prevPreviewBtn = document.querySelector('.audio-preview-btn.playing');
                if (prevPreviewBtn) {
                    if (audioPlayer) {
                        audioPlayer.pause();
                        audioPlayer.currentTime = 0;
                    }
                    prevPreviewBtn.classList.remove('playing');
                    prevPreviewBtn.innerHTML = '<i class="fas fa-play"></i>';
                }
                
                // 设置音频源并播放
                if (audioPlayer) {
                    audioPlayer.src = audioUrl;
                    audioPlayer.play().catch(error => {
                        console.error('音频播放失败:', error);
                        showErrorMessage('音频预览播放失败，请稍后再试');
                    });
                    
                    // 监听音频播放结束事件
                    audioPlayer.onended = () => {
                        this.classList.remove('playing');
                        this.innerHTML = '<i class="fas fa-play"></i>';
                    };
                }
                
                this.classList.add('playing');
                this.innerHTML = '<i class="fas fa-pause"></i>';
            }
        });
    });
    
    // 生成视频按钮点击事件
    generateBtn.addEventListener('click', function() {
        const promptText = videoPrompt.value.trim();
        
        // 验证输入
        if (!promptText) {
            showErrorMessage('请输入视频描述内容');
            return;
        }
        
        // 禁用生成按钮
        generateBtn.disabled = true;
        generateBtn.textContent = '生成中...';
        
        // 清空之前的预览和消息
        clearPreview();
        clearMessages();
        
        // 显示加载状态
        showLoadingState();
        
        // 模拟视频生成过程
        simulateVideoGeneration(promptText);
    });
    
    // 下载按钮点击事件
    downloadBtn.addEventListener('click', function() {
        // 在实际应用中，这里会触发真实的视频下载
        const downloadLink = document.createElement('a');
        downloadLink.href = sampleVideoUrl;
        downloadLink.download = 'ai-generated-video.mp4';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        
        showSuccessMessage('视频下载已开始');
    });
    
    // 重新生成按钮点击事件
    regenerateBtn.addEventListener('click', function() {
        // 清空预览
        clearPreview();
        clearMessages();
        
        // 禁用操作按钮
        downloadBtn.disabled = true;
        regenerateBtn.disabled = true;
        
        // 启用生成按钮
        generateBtn.disabled = false;
        generateBtn.textContent = '生成视频';
        
        // 显示准备状态
        showStatusMessage('准备就绪');
    });
    
    // 获取当前选中的风格
    function getSelectedStyle() {
        const selected = document.querySelector('.style-option.selected');
        if (selected) {
            return selected.getAttribute('data-style');
        }
        return 'realistic'; // 默认风格
    }
    
    // 获取当前选中的音频
    function getSelectedAudio() {
        const selected = document.querySelector('.audio-option.selected');
        if (selected) {
            return selected.getAttribute('data-audio');
        }
        return 'soft'; // 默认音频
    }
    
    // 模拟视频生成过程
    function simulateVideoGeneration(prompt) {
        // 获取用户选择的参数
        const style = getSelectedStyle();
        const audio = getSelectedAudio();
        const duration = videoDuration.value;
        const resolution = videoResolution.value;
        
        // 构建请求参数
        const requestData = {
            prompt: prompt,
            style: style,
            audio: audio,
            duration: duration,
            resolution: resolution
        };
        
        console.log('视频生成请求:', requestData);
        
        // 模拟网络请求延迟
        setTimeout(function() {
            // 随机模拟成功或失败（90%成功率）
            const isSuccess = Math.random() < 0.9;
            
            if (isSuccess) {
                // 显示生成成功的视频
                displayGeneratedVideo();
                
                // 更新状态消息
                showStatusMessage('视频生成成功！');
                
                // 启用操作按钮
                downloadBtn.disabled = false;
                regenerateBtn.disabled = false;
            } else {
                // 显示错误消息
                showErrorMessage('视频生成失败，请重试');
                
                // 重新启用生成按钮
                generateBtn.disabled = false;
                generateBtn.textContent = '生成视频';
            }
        }, 3000); // 模拟3秒的生成时间
    }
    
    // 显示加载状态
    function showLoadingState() {
        previewContainer.innerHTML = `
            <div style="text-align: center;">
                <div class="loading-spinner"></div>
                <p style="font-size: 1.1rem; color: #4a5568; font-weight: 500;">正在生成视频，请稍候...</p>
            </div>
        `;
        
        showStatusMessage('AI正在创作中...');
    }
    
    // 显示生成的视频
    function displayGeneratedVideo() {
        previewContainer.innerHTML = `
            <video id="videoPreview" controls>
                <source src="${sampleVideoUrl}" type="video/mp4">
                您的浏览器不支持视频播放。
            </video>
        `;
    }
    
    // 清空预览区域
    function clearPreview() {
        previewContainer.innerHTML = `
            <div class="placeholder">
                <div class="placeholder-icon"><i class="fas fa-film"></i></div>
                <h3>等待创作灵感</h3>
                <p>输入你的创意描述，选择风格和音乐，然后点击"生成视频"按钮</p>
            </div>
        `;
    }
    
    // 显示状态消息
    function showStatusMessage(message) {
        statusContainer.innerHTML = `
            <div class="status-indicator"></div>
            <div class="status-message">${message}</div>
        `;
    }
    
    // 显示错误消息
    function showErrorMessage(message) {
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i>${message}`;
        
        // 检查是否已存在错误消息
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // 添加错误消息到输入区域
        const inputSection = document.querySelector('.input-section');
        inputSection.appendChild(errorElement);
        
        // 3秒后自动移除错误消息
        setTimeout(function() {
            if (errorElement.parentNode) {
                errorElement.remove();
            }
        }, 3000);
    }
    
    // 显示成功消息
    function showSuccessMessage(message) {
        const successElement = document.createElement('div');
        successElement.className = 'success-message';
        successElement.innerHTML = `<i class="fas fa-check-circle"></i>${message}`;
        
        // 检查是否已存在成功消息
        const existingSuccess = document.querySelector('.success-message');
        if (existingSuccess) {
            existingSuccess.remove();
        }
        
        // 添加成功消息到预览区域
        const previewSection = document.querySelector('.preview-section');
        previewSection.appendChild(successElement);
        
        // 3秒后自动移除成功消息
        setTimeout(function() {
            if (successElement.parentNode) {
                successElement.remove();
            }
        }, 3000);
    }
    
    // 清空所有消息
    function clearMessages() {
        const errorElement = document.querySelector('.error-message');
        const successElement = document.querySelector('.success-message');
        
        if (errorElement) {
            errorElement.remove();
        }
        
        if (successElement) {
            successElement.remove();
        }
    }
    
    // 添加一些示例提示文本到文本域
    videoPrompt.placeholder = `描述你想要的视频内容...
例如：
- 一段关于城市日出的短视频，展示繁忙都市从宁静到喧嚣的转变
- 一个介绍健康饮食的教育视频，包含各种健康食品的制作过程
- 一部宣传环保理念的动画短片，讲述大自然与人类的关系`;
});