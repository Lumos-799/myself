// 全局变量
const ADMIN_PASSWORD = 'LL912222';
let posts = JSON.parse(localStorage.getItem('posts')) || [];
let aboutContent = localStorage.getItem('aboutContent') || `# 欢迎来到我的个人网站！

这里是我的个人介绍，你可以点击编辑按钮来修改内容。

## 关于我

支持完整的Markdown语法，包括：

- **粗体文字**
- *斜体文字*
- \`代码块\`
- [链接](https://example.com)
- 图片插入功能

### 技能

- 前端开发
- 后端开发
- 数据库设计

> 这是一个引用块示例

\`\`\`javascript
// 代码块示例
function hello() {
    console.log("Hello World!");
}
\`\`\``;

let currentPostId = null;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    loadAboutContent();
    loadPosts();
});

// 导航功能
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.dataset.section;
            
            // 更新导航按钮状态
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // 切换内容区域
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetSection) {
                    section.classList.add('active');
                }
            });
        });
    });
}

// 加载个人介绍内容
function loadAboutContent() {
    const contentElement = document.getElementById('about-content');
    contentElement.innerHTML = marked.parse(aboutContent);
}

// 编辑个人介绍
function editAbout() {
    document.getElementById('about-editor').value = aboutContent;
    document.getElementById('admin-password').value = '';
    showModal('edit-modal');
}

// 保存个人介绍
function saveAbout() {
    const password = document.getElementById('admin-password').value;
    const content = document.getElementById('about-editor').value;
    
    if (password !== ADMIN_PASSWORD) {
        showNotification('密码错误！', 'error');
        return;
    }
    
    if (!content.trim()) {
        showNotification('内容不能为空！', 'error');
        return;
    }
    
    aboutContent = content;
    localStorage.setItem('aboutContent', aboutContent);
    loadAboutContent();
    closeModal('edit-modal');
    showNotification('保存成功！', 'success');
}

// 显示添加帖子模态框
function showAddPost() {
    // 清空表单
    document.getElementById('post-author').value = '';
    document.getElementById('post-password').value = '';
    document.getElementById('post-title').value = '';
    document.getElementById('post-content').value = '';
    document.getElementById('post-avatar').value = '';
    document.getElementById('avatar-preview').innerHTML = '';
    
    showModal('add-post-modal');
}

// 头像预览
function previewAvatar(input) {
    const preview = document.getElementById('avatar-preview');
    preview.innerHTML = '';
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            preview.appendChild(img);
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// 编辑帖子头像预览
function previewEditAvatar(input) {
    const preview = document.getElementById('edit-avatar-preview');
    preview.innerHTML = '';
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            preview.appendChild(img);
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// 插入图片到文本区域
function insertImage(textareaId, input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const textarea = document.getElementById(textareaId);
            const imageMarkdown = `![图片](${e.target.result})`;
            
            // 在光标位置插入图片
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const text = textarea.value;
            
            textarea.value = text.substring(0, start) + imageMarkdown + text.substring(end);
            textarea.focus();
            textarea.setSelectionRange(start + imageMarkdown.length, start + imageMarkdown.length);
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// 添加帖子
function addPost() {
    const author = document.getElementById('post-author').value.trim();
    const password = document.getElementById('post-password').value;
    const title = document.getElementById('post-title').value.trim();
    const content = document.getElementById('post-content').value.trim();
    const avatarFile = document.getElementById('post-avatar').files[0];
    
    if (!author || !password || !title || !content) {
        showNotification('请填写所有必填字段！', 'error');
        return;
    }
    
    const post = {
        id: Date.now().toString(),
        author: author,
        password: password,
        title: title,
        content: content,
        date: new Date().toLocaleString('zh-CN'),
        avatar: null
    };
    
    // 处理头像
    if (avatarFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            post.avatar = e.target.result;
            savePost(post);
        };
        reader.readAsDataURL(avatarFile);
    } else {
        // 使用默认头像
        post.avatar = generateDefaultAvatar(author);
        savePost(post);
    }
}

// 生成默认头像
function generateDefaultAvatar(name) {
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    
    // 背景色
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    const bgColor = colors[name.charCodeAt(0) % colors.length];
    
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 100, 100);
    
    // 文字
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.charAt(0).toUpperCase(), 50, 50);
    
    return canvas.toDataURL();
}

// 保存帖子
function savePost(post) {
    posts.unshift(post);
    localStorage.setItem('posts', JSON.stringify(posts));
    loadPosts();
    closeModal('add-post-modal');
    showNotification('帖子发布成功！', 'success');
}

// 加载帖子
function loadPosts() {
    const container = document.getElementById('posts-container');
    container.innerHTML = '';
    
    if (posts.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #90a4ae;">
                <i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 20px; opacity: 0.5;"></i>
                <p>还没有帖子，快来发布第一个吧！</p>
            </div>
        `;
        return;
    }
    
    posts.forEach(post => {
        const postCard = createPostCard(post);
        container.appendChild(postCard);
    });
}

// 创建帖子卡片
function createPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    card.onclick = () => viewPost(post.id);
    
    // 生成预览内容（纯文本，限制长度）
    const preview = post.content.replace(/[#*`>\[\]!]/g, '').substring(0, 100) + (post.content.length > 100 ? '...' : '');
    
    card.innerHTML = `
        <div class="post-header">
            <img src="${post.avatar}" alt="${post.author}" class="author-avatar">
            <span class="post-author">${escapeHtml(post.author)}</span>
            <span class="post-date">${post.date}</span>
        </div>
        <h3 class="post-title">${escapeHtml(post.title)}</h3>
        <div class="post-preview">${escapeHtml(preview)}</div>
        <div class="read-more">
            <span>阅读全文</span>
            <i class="fas fa-arrow-right"></i>
        </div>
    `;
    
    return card;
}

// 查看帖子
function viewPost(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    currentPostId = postId;
    
    document.getElementById('view-post-title').textContent = post.title;
    document.getElementById('view-post-author').textContent = post.author;
    document.getElementById('view-post-date').textContent = post.date;
    document.getElementById('view-post-avatar').src = post.avatar;
    document.getElementById('view-post-content').innerHTML = marked.parse(post.content);
    
    showModal('view-post-modal');
}

// 编辑帖子
function editPost() {
    if (!currentPostId) return;
    
    const post = posts.find(p => p.id === currentPostId);
    if (!post) return;
    
    // 填充编辑表单
    document.getElementById('edit-post-password').value = '';
    document.getElementById('edit-post-title').value = post.title;
    document.getElementById('edit-post-content').value = post.content;
    document.getElementById('edit-post-avatar').value = '';
    
    // 显示当前头像
    const preview = document.getElementById('edit-avatar-preview');
    preview.innerHTML = `<img src="${post.avatar}" alt="当前头像">`;
    
    closeModal('view-post-modal');
    showModal('edit-post-modal');
}

// 保存编辑的帖子
function saveEditPost() {
    if (!currentPostId) return;
    
    const post = posts.find(p => p.id === currentPostId);
    if (!post) return;
    
    const password = document.getElementById('edit-post-password').value;
    const title = document.getElementById('edit-post-title').value.trim();
    const content = document.getElementById('edit-post-content').value.trim();
    const avatarFile = document.getElementById('edit-post-avatar').files[0];
    
    if (password !== post.password) {
        showNotification('密码错误！', 'error');
        return;
    }
    
    if (!title || !content) {
        showNotification('标题和内容不能为空！', 'error');
        return;
    }
    
    // 更新帖子信息
    post.title = title;
    post.content = content;
    post.date = new Date().toLocaleString('zh-CN') + ' (已编辑)';
    
    // 处理头像更新
    if (avatarFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            post.avatar = e.target.result;
            finishEditPost();
        };
        reader.readAsDataURL(avatarFile);
    } else {
        finishEditPost();
    }
}

// 完成帖子编辑
function finishEditPost() {
    localStorage.setItem('posts', JSON.stringify(posts));
    loadPosts();
    closeModal('edit-post-modal');
    showNotification('帖子更新成功！', 'success');
    currentPostId = null;
}

// 删除帖子
function deletePost() {
    if (!currentPostId) return;
    
    const post = posts.find(p => p.id === currentPostId);
    if (!post) return;
    
    const password = prompt('请输入密码以确认删除:');
    if (password !== post.password) {
        showNotification('密码错误！', 'error');
        return;
    }
    
    if (confirm('确定要删除这个帖子吗？此操作不可恢复！')) {
        posts = posts.filter(p => p.id !== currentPostId);
        localStorage.setItem('posts', JSON.stringify(posts));
        loadPosts();
        closeModal('view-post-modal');
        showNotification('帖子已删除！', 'success');
        currentPostId = null;
    }
}

// 模态框控制
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

// 点击模态框外部关闭
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
});

// ESC键关闭模态框
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
            openModal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    }
});

// 通知功能
function showNotification(message, type = 'info') {
    // 移除现有通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加通知样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 15px 20px;
        border-radius: 10px;
        color: white;
        font-weight: 500;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        transform: translateX(100%);
        transition: transform 0.3s ease;
        ${type === 'success' ? 'background: linear-gradient(45deg, #4caf50, #45a049);' : 
          type === 'error' ? 'background: linear-gradient(45deg, #f44336, #d32f2f);' : 
          'background: linear-gradient(45deg, #2196f3, #1976d2);'}
    `;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// HTML转义函数
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// 页面加载完成后的初始化
window.addEventListener('load', function() {
    // 添加页面加载动画
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // 检查是否有保存的数据
    if (posts.length === 0 && !localStorage.getItem('aboutContent')) {
        showNotification('欢迎使用LZX的个人网站！', 'success');
    }
});