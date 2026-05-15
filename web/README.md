# Web Platform

基于 Next.js 14 的交互式学习平台。

## 功能

- 课程列表浏览
- 课程详情页面
- 代码执行器（演示）
- 多语言支持（中/英/日）

## 开发

```bash
cd web
npm install
npm run dev
```

## 结构

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   ├── globals.css        # 全局样式
│   └── course/[id]/       # 课程详情页
├── components/            # React 组件
│   ├── Header.tsx        # 页头
│   ├── CourseViewer.tsx  # 课程查看器
│   └── CodeRunner.tsx    # 代码执行器
└── lib/                  # 工具库
    ├── i18n.ts           # 国际化
    └── utils.ts          # 工具函数
```

## 注意

代码执行功能为演示模式，实际部署需要在服务端配置沙箱环境。
