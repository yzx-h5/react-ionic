# 基于 Node.js 镜像来构建 React 应用
FROM node:22.14.0 AS build

# 设置工作目录
WORKDIR /app

COPY package*.json ./

# 设置npm配置，使用公共仓库并忽略私有仓库配置
RUN npm config set registry https://registry.npmjs.org/ && \
    npm config set strict-ssl false && \
    npm config set fetch-retry-mintimeout 20000 && \
    npm config set fetch-retry-maxtimeout 120000

# 清理缓存并安装依赖，添加错误处理
RUN npm cache clean --force && \
    npm install --verbose --no-audit --no-fund

# 复制源代码
COPY . .

# 设置 Node.js 内存限制为 4GB，防止构建时内存溢出
ENV NODE_OPTIONS="--max-old-space-size=4096"

# 构建 React 应用
RUN npm run build

# 使用 Nginx 作为生产环境服务器
FROM nginx:alpine

# 复制构建好的应用到 Nginx 的默认目录
COPY --from=build /app/dist /usr/share/nginx/html

# 复制 Nginx 配置文件
COPY nginx.conf /etc/nginx/nginx.conf

# 暴露 Nginx 默认端口
EXPOSE 8080

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
