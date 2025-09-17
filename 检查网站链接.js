// 网站链接检查脚本
// 这个简单的脚本可以帮助您检查网站中的图片、CSS和JS文件是否都能正确加载
// 使用方法：在浏览器中打开网站后，将此代码粘贴到浏览器的控制台中运行

console.log('====== 网站链接检查工具 ======');

// 检查图片链接
function checkImages() {
    console.log('\n[正在检查图片链接...]');
    const images = document.querySelectorAll('img');
    let brokenImages = 0;
    
    images.forEach((img, index) => {
        const imgUrl = img.src;
        if (!imgUrl || imgUrl.startsWith('data:')) return; // 跳过空白或base64图片
        
        const testImage = new Image();
        testImage.onload = function() {
            console.log(`✅ 图片 ${index + 1}/${images.length}: ${imgUrl} 加载成功`);
        };
        
        testImage.onerror = function() {
            brokenImages++;
            console.log(`❌ 图片 ${index + 1}/${images.length}: ${imgUrl} 加载失败！`);
        };
        
        testImage.src = imgUrl;
    });
    
    setTimeout(() => {
        if (brokenImages === 0) {
            console.log('✅ 所有图片检查通过！');
        } else {
            console.log(`⚠️ 发现 ${brokenImages} 个图片链接问题，请修复后再部署。`);
        }
    }, 3000);
}

// 检查CSS链接
function checkStylesheets() {
    console.log('\n[正在检查CSS链接...]');
    const stylesheets = document.querySelectorAll('link[rel="stylesheet"]');
    let brokenStylesheets = 0;
    
    stylesheets.forEach((stylesheet, index) => {
        const href = stylesheet.href;
        if (!href) return;
        
        fetch(href)
            .then(response => {
                if (response.ok) {
                    console.log(`✅ CSS ${index + 1}/${stylesheets.length}: ${href} 加载成功`);
                } else {
                    brokenStylesheets++;
                    console.log(`❌ CSS ${index + 1}/${stylesheets.length}: ${href} 加载失败！`);
                }
            })
            .catch(error => {
                brokenStylesheets++;
                console.log(`❌ CSS ${index + 1}/${stylesheets.length}: ${href} 加载失败: ${error}`);
            });
    });
    
    setTimeout(() => {
        if (brokenStylesheets === 0) {
            console.log('✅ 所有CSS检查通过！');
        } else {
            console.log(`⚠️ 发现 ${brokenStylesheets} 个CSS链接问题，请修复后再部署。`);
        }
    }, 3000);
}

// 检查JavaScript链接
function checkScripts() {
    console.log('\n[正在检查JavaScript链接...]');
    const scripts = document.querySelectorAll('script[src]');
    let brokenScripts = 0;
    
    scripts.forEach((script, index) => {
        const src = script.src;
        if (!src) return;
        
        fetch(src)
            .then(response => {
                if (response.ok) {
                    console.log(`✅ JS ${index + 1}/${scripts.length}: ${src} 加载成功`);
                } else {
                    brokenScripts++;
                    console.log(`❌ JS ${index + 1}/${scripts.length}: ${src} 加载失败！`);
                }
            })
            .catch(error => {
                brokenScripts++;
                console.log(`❌ JS ${index + 1}/${scripts.length}: ${src} 加载失败: ${error}`);
            });
    });
    
    setTimeout(() => {
        if (brokenScripts === 0) {
            console.log('✅ 所有JavaScript检查通过！');
        } else {
            console.log(`⚠️ 发现 ${brokenScripts} 个JavaScript链接问题，请修复后再部署。`);
        }
    }, 3000);
}

// 运行所有检查
function runAllChecks() {
    checkImages();
    checkStylesheets();
    checkScripts();
    
    setTimeout(() => {
        console.log('\n====== 检查完成 ======');
        console.log('如果所有检查都通过，您的网站已经准备好部署了！');
        console.log('请参考 网站部署指南.md 文件进行部署。');
    }, 4000);
}

// 提示用户如何使用
console.log('请在浏览器中打开您的网站，然后按以下步骤操作：');
console.log('1. 按 F12 打开开发者工具');
console.log('2. 切换到 "Console" 标签');
console.log('3. 复制此脚本并粘贴到控制台中');
console.log('4. 调用 runAllChecks() 函数开始检查');
console.log('\n例如：在控制台中输入 runAllChecks() 然后按回车');
console.log('\n温馨提示：请确保您的设备已连接互联网。');
console.log('\n====== 祝您部署成功！======');