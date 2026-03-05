## 代理池管理 API

### 1. 获取所有代理池

**接口地址**: `GET /api/proxy-pools`

**描述**: 获取数据库中所有代理池记录，支持按状态和类型筛选

**查询参数**:
- `is_active` (boolean, 可选): 筛选激活状态 (true/false)
- `proxy_type` (string, 可选): 筛选代理类型 (http, https, socks4, socks5)

**请求示例**:
- `GET /api/proxy-pools` - 获取所有代理池
- `GET /api/proxy-pools?is_active=true` - 获取激活的代理池
- `GET /api/proxy-pools?proxy_type=http` - 获取HTTP代理
- `GET /api/proxy-pools?is_active=true&proxy_type=socks5` - 获取激活的SOCKS5代理

**响应示例**:
```json
[
  {
    "id": 1,
    "name": "高速HTTP代理",
    "proxy_type": "http",
    "host": "proxy1.example.com",
    "port": 8080,
    "username": "user1",
    "password": "pass1",
    "is_active": true,
    "last_used": "2024-01-01T15:30:00",
    "success_count": 150,
    "failure_count": 5,
    "response_time": 0.25,
    "created_at": "2024-01-01T10:00:00",
    "updated_at": "2024-01-01T15:30:00"
  },
  {
    "id": 2,
    "name": "SOCKS5代理服务器",
    "proxy_type": "socks5",
    "host": "192.168.1.100",
    "port": 1080,
    "username": null,
    "password": null,
    "is_active": true,
    "last_used": null,
    "success_count": 0,
    "failure_count": 0,
    "response_time": null,
    "created_at": "2024-01-01T14:00:00",
    "updated_at": "2024-01-01T14:00:00"
  }
]
```

### 2. 获取单个代理池

**接口地址**: `GET /api/proxy-pools/{id}`

**描述**: 根据ID获取特定的代理池

**路径参数**:
- `id` (integer): 代理池ID

**响应示例**:
```json
{
  "id": 1,
  "name": "高速HTTP代理",
  "proxy_type": "http",
  "host": "proxy1.example.com",
  "port": 8080,
  "username": "user1",
  "password": "pass1",
  "is_active": true,
  "last_used": "2024-01-01T15:30:00",
  "success_count": 150,
  "failure_count": 5,
  "response_time": 0.25,
  "created_at": "2024-01-01T10:00:00",
  "updated_at": "2024-01-01T15:30:00"
}
```

### 3. 创建代理池

**接口地址**: `POST /api/proxy-pools`

**描述**: 创建新的代理池记录

**请求参数**:
```json
{
  "name": "新HTTP代理",
  "proxy_type": "http",
  "host": "proxy2.example.com",
  "port": 3128,
  "username": "proxyuser",
  "password": "proxypass",
  "is_active": true
}
```

**字段说明**:
- `name` (string, 必填): 代理池名称
- `proxy_type` (string, 必填): 代理类型 (http, https, socks4, socks5)
- `host` (string, 必填): 代理服务器地址
- `port` (integer, 必填): 端口号 (1-65535)
- `username` (string, 可选): 认证用户名
- `password` (string, 可选): 认证密码
- `is_active` (boolean, 可选): 是否激活，默认true

**响应示例**:
```json
{
  "id": 3,
  "name": "新HTTP代理",
  "proxy_type": "http",
  "host": "proxy2.example.com",
  "port": 3128,
  "username": "proxyuser",
  "password": "proxypass",
  "is_active": true,
  "last_used": null,
  "success_count": 0,
  "failure_count": 0,
  "response_time": null,
  "created_at": "2024-01-01T16:00:00",
  "updated_at": "2024-01-01T16:00:00"
}
```

### 4. 更新代理池

**接口地址**: `PUT /api/proxy-pools/{id}`

**描述**: 更新指定ID的代理池

**路径参数**:
- `id` (integer): 代理池ID

**请求参数**:
```json
{
  "name": "更新后的代理名称",
  "is_active": false,
  "response_time": 0.35
}
```

### 5. 删除代理池

**接口地址**: `DELETE /api/proxy-pools/{id}`

**描述**: 删除指定ID的代理池

**路径参数**:
- `id` (integer): 代理池ID

**响应示例**:
```json
{
  "message": "Proxy pool deleted successfully"
}
```