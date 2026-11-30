# 身后未来 · The Future After Death

一个 React + Vite + TypeScript 单页互动叙事原型。它通过并置的个人时间与社会时间，呈现“后来到来的改变”与“无法共享的未来”之间不可被抹平的距离。

## 启动

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

## 互动路径

1. 进入后先沿“她的时间”滚动。桌面端两栏独立滚动，窄屏直接滑动页面。
2. 点击卡片可放大查看。滚到终止节点时，社会时间会自然显现。
3. 打开一张社会事件卡，点击“回看可能相关的过去”。打开一张高亮的个人事件卡，再点击“建立这段对应”。
4. 建立两段或以上对应关系后，可以查看关系星图。

## 项目结构

```text
src/
  components/        Timeline、EventCard、EventDetail、ConnectionLayer、RelationPanel、ConstellationView
  data/events.ts     所有文本占位事件数据
  types.ts           数据类型
  App.tsx            交互状态与页面编排
  styles.css          响应式视觉与动效
```

## 替换事件素材

所有当前叙事均是非可识别的文本占位。研究团队可直接编辑 `src/data/events.ts` 中的 `personalEvents` 和 `socialEvents`；右侧卡的 `relatedPersonalIds` 用来声明可被提示、并可建立对应关系的左侧卡片 ID。请仅替换为经过核实、并经过相应伦理审阅的史料。
