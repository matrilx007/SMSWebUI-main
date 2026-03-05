# 代理池过滤功能测试指南

## 过滤功能说明
代理池页面现在支持以下三种过滤条件：

### 1. 启用状态 (enabled)
- **全部**: 显示所有代理池
- **启用**: 只显示 enabled=true 的代理池
- **禁用**: 只显示 enabled=false 的代理池

### 2. 存活状态 (is_active)
- **全部**: 显示所有代理池
- **存活**: 只显示 is_active=true 的代理池
- **离线**: 只显示 is_active=false 的代理池

### 3. 代理类型 (proxy_type)
- **全部**: 显示所有类型的代理池
- **HTTP**: 只显示 proxy_type="http" 的代理池
- **HTTPS**: 只显示 proxy_type="https" 的代理池
- **SOCKS4**: 只显示 proxy_type="socks4" 的代理池
- **SOCKS5**: 只显示 proxy_type="socks5" 的代理池

## API 请求示例

### 获取启用的代理池
```
GET /api/proxy-pools?enabled=true
```

### 获取存活的 SOCKS5 代理池
```
GET /api/proxy-pools?is_active=true&proxy_type=socks5
```

### 获取禁用且离线的代理池
```
GET /api/proxy-pools?enabled=false&is_active=false
```

### 组合过滤条件
```
GET /api/proxy-pools?enabled=true&is_active=true&proxy_type=http
```

## UI 功能特性

1. **筛选条件卡片**: 在代理池列表上方显示筛选条件
2. **动态过滤**: 选择过滤条件后立即应用，无需手动刷新
3. **当前筛选显示**: 以徽章形式显示当前生效的筛选条件
4. **单个删除**: 可以点击徽章上的 X 删除单个筛选条件
5. **清除所有**: 一键清除所有筛选条件
6. **状态区分**:
   - 启用状态: 绿色表示启用，灰色表示禁用
   - 存活状态: 绿色表示存活，红色表示离线

## 测试步骤

1. 打开代理池管理页面
2. 在筛选条件区域测试不同的过滤组合
3. 验证列表内容是否按照筛选条件正确显示
4. 测试清除筛选功能
5. 验证创建/编辑代理池后筛选条件是否保持