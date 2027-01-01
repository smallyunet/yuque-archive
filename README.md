# smallyu 的语雀归档

[yuque.smallyu.net](https://yuque.smallyu.net/) 收录 2018 年 7 月至 2020 年 10 月的 93 篇旧文，包括胡说八道 39 篇、寻常的路 33 篇、BUG日志 20 篇、恐惧实验室 1 篇。

日期取原文创建时间（北京时间）。归档保留当时的观点、技术版本和未解决的问题。部分文章删去了私人信息、工作细节和配图，示例中的连接凭据已替换。文章页和列表均标记了有删改的条目。

首页可按知识库、年份和关键词筛选。每篇文章都有独立地址，可直接分享。站点不依赖语雀登录或在线资源。

## 本地构建

仅使用公开的 archive.json 生成页面。在 Node.js 22 或更高版本下运行以下命令。

```sh
npm ci --ignore-scripts
npm run build
npm run check
python3 -m http.server 8000 --bind 127.0.0.1
```

GitHub Pages 从 main 分支根目录发布。新增文章需在提交前审核标题、正文、代码示例和外链。删除条目时同步删除对应的文章目录。
