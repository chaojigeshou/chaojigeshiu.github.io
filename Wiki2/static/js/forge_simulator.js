// 锻造记录管理
let forgeHistory = [];

// 添加锻造记录
function addForgeRecord(record) {
    // 添加时间戳
    record.timestamp = new Date().getTime();
    
    // 添加到历史记录开头
    forgeHistory.unshift(record);
    
    // 保留最新的5条记录
    if (forgeHistory.length > 5) {
        forgeHistory = forgeHistory.slice(0, 5);
    }
}

// 获取锻造记录
function getForgeHistory() {
    return forgeHistory;
}

// 显示锻造记录
function displayForgeHistory() {
    const historyContent = document.getElementById('forge-history-content');
    
    // 如果找不到历史记录容器，直接返回
    if (!historyContent) {
        console.error('找不到锻造历史记录容器');
        return;
    }
    
    // 清空现有内容
    historyContent.innerHTML = '';
    
    if (forgeHistory.length === 0) {
        historyContent.innerHTML = '<p class="no-history-message">暂无锻造记录</p>';
        return;
    }
    
    // 创建记录项
    forgeHistory.forEach((record, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'forge-result-item';
        
        // 格式化时间
        const date = new Date(record.timestamp);
        const timeStr = date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        // 构建矿物列表显示
        let mineralsHtml = '';
        if (record.minerals && record.minerals.length > 0) {
            mineralsHtml = '<div class="minerals-used">使用矿石：';
            record.minerals.forEach(mineral => {
                mineralsHtml += `<span class="mineral-tag">${mineral.name}×${mineral.quantity}</span>`;
            });
            mineralsHtml += '</div>';
        }
        
        // 构建倍率计算详情
        let rateDetails = '';
        if (record.rateInfo) {
            rateDetails = `
                <div class="rate-details">
                    倍率计算：<br>
                    总倍率: ${record.rateInfo.totalRate.toFixed(2)} = 
                    ${record.rateInfo.calculation}
                </div>`;
        }
        
        resultItem.innerHTML = `
            ${record.image ? `<img src="${record.image}" alt="锻造结果" class="result-image" onclick="expandImage(event, this)">` : ''}
            <div class="forge-result-text">
                <div class="forge-result-header">
                    ${record.resultHeader}
                    <span class="timestamp">[${timeStr}]</span>
                </div>
                <div class="forge-result-details">
                    ${record.resultDetails}
                </div>
                ${mineralsHtml}
                ${rateDetails}
            </div>
        `;
        
        // 添加动画延迟，让记录逐个出现
        setTimeout(() => {
            resultItem.style.animationDelay = `${index * 0.1}s`;
        }, 10);
        
        historyContent.appendChild(resultItem);
    });
}

// 展开记录详情
function expandRecord(element) {
    // 切换展开状态
    element.classList.toggle('expanded');
}

// 展开图片
function expandImage(event, img) {
    event.stopPropagation();
    // 创建遮罩层
    const overlay = document.createElement('div');
    overlay.className = 'image-overlay';
    
    // 创建放大图片
    const enlargedImg = document.createElement('img');
    enlargedImg.src = img.src;
    enlargedImg.className = 'enlarged-image';
    
    // 点击遮罩关闭
    overlay.addEventListener('click', () => {
        overlay.style.animation = 'fadeOut 0.3s forwards';
        setTimeout(() => {
            overlay.remove();
        }, 300);
    });
    
    // 阻止事件冒泡
    enlargedImg.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    overlay.appendChild(enlargedImg);
    document.body.appendChild(overlay);
}

// 在锻造成功后调用此函数
function onForgeSuccess(details, minerals, rateInfo, imageFileName = '') {
    const record = {
        // 使用更健壮的正则匹配，支持多行内容
        resultHeader: details.match(/<div class="forge-result-header">([\s\S]*?)<\/div>/)[1].trim(),
        resultDetails: details.match(/<div class="forge-result-details">([\s\S]*?)<\/div>/)[1].trim(),
        minerals: minerals,
        rateInfo: rateInfo,
        image: imageFileName ? `/static/images/${imageFileName}` : ''
    };
    
    addForgeRecord(record);
    displayForgeHistory();
}

// 页面加载完成后执行动画
document.addEventListener('DOMContentLoaded', function() {
    // 获取标题元素和容器元素
    const animatedTitle = document.querySelector('.animated-title');
    const container = document.querySelector('.container');
    const body = document.body;
    
    // 添加一个小小的延迟，确保元素已经渲染
    setTimeout(function() {
        // 显示标题
        animatedTitle.classList.add('visible');
        
        // 1.2秒后隐藏标题并显示内容
        setTimeout(function() {
            animatedTitle.classList.add('hidden');
            body.classList.remove('page-loading');
            
            // 添加缩放动画到容器
            setTimeout(function() {
                container.style.opacity = '1';
                container.style.transform = 'scale(1)';
                
                // 添加loaded类触发内部元素动画
                container.classList.add('loaded');
                
                // 依次显示各部分内容
                setTimeout(function() {
                    document.querySelector('.game-container').classList.add('visible');
                }, 100);
                
                setTimeout(function() {
                    document.querySelector('.mineral-list').classList.add('visible');
                }, 200);
                
                /*
                setTimeout(function() {
                    document.querySelector('.forge').classList.add('visible');
                }, 300);
                */
                
                setTimeout(function() {
                    document.querySelector('.grid-container').classList.add('visible');
                }, 400);
                
                setTimeout(function() {
                    document.querySelector('.forge-history-container').classList.add('visible');
                }, 500);
            }, 50);
        }, 1200);
    }, 100);
    
    // 清空锻造记录功能
    const clearHistoryBtn = document.getElementById('clear-history');
    const historyContent = document.getElementById('forge-history-content');
    
    if (clearHistoryBtn && historyContent) {
        clearHistoryBtn.addEventListener('click', function() {
            // 确认是否清空记录
            if (confirm('确定要清空所有锻造记录吗？')) {
                // 清空记录内容
                historyContent.innerHTML = '<p class="no-history-message">暂无锻造记录</p>';
                
                // 如果有onClearHistory回调函数，则调用它
                if (typeof onClearHistory === 'function') {
                    onClearHistory();
                }
            }
        });
    }
});