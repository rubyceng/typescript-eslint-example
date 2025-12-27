# TypeScript Eslint Prettier Setup

## 1. 项目初始化

> 如果是现有项目或已通过脚手架生成，可跳过此步。

```bash
pnpm init
pnpm add -D typescript @types/node
pnpm tsc --init
mkdir src
touch src/index.ts
```

---

## 2. 安装 ESLint 核心依赖

### 📦 依赖包说明

在安装前，先了解一下我们需要用到的核心库：

**TS 核心支持**

- **`typescript-eslint`**: 统一了旧版的 parser 和 plugin，是官方推荐的新包。
- **`eslint-import-resolver-typescript`**: 让 import 插件能正确解析 TS 的 path mapping 和 .ts 文件。
- **`@types/node`**: 为 Node.js 提供类型支持。
- **`globals`**: 提供预定义的全局变量集合（如 `process`, `__dirname`）。

**功能增强插件**

- **`eslint-plugin-import`**: 检查 import/export 语法的正确性。
- **`eslint-plugin-unicorn`**: 社区大神 sindresorhus 维护的“现代最佳实践”合集（290+ 条规则）。
- **`eslint-plugin-unused-imports`**: 最好用的自动删除未引用 import 的插件（比内置规则快 10 倍）。
- **`eslint-plugin-perfectionist`**: 强大的排序插件（支持 import、对象、类成员等自然排序）。
- **`@eslint/js`**: ESLint 官方精选推荐规则集。

### 🚀 执行安装

```bash
pnpm add -D eslint-plugin-unused-imports \
            eslint-plugin-import \
            eslint-plugin-unicorn \
            eslint-plugin-perfectionist \
            @eslint/js \
            typescript \
            @types/node \
            eslint-import-resolver-typescript \
            typescript-eslint \
            globals
```

---

## 3. 准备 ESLint 环境

### 全局安装 ESLint (可选)

推荐全局安装以便于在命令行快速调用。

```bash
# npm
npm install -g eslint

# yarn
yarn global add eslint

# pnpm
pnpm add -g eslint

# bun
bun add -g eslint
```

### VS Code 插件

- 请安装官方插件：[**VS Code ESLint Extension**](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)

---

## 4. 配置 ESLint

在根目录创建 `eslint.config.mjs` (注意：这是 Flat Config 格式)。

```javascript
// eslint.config.mjs
import js from '@eslint/js';
import imports from 'eslint-plugin-import';
import perfectionist from 'eslint-plugin-perfectionist';
import unicorn from 'eslint-plugin-unicorn';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default [
  // 1. 基础 + TS 专用 parser
  { files: ['**/*.{js,ts,mjs,cjs}'] },
  {
    languageOptions: {
      globals: { ...globals.node },
      parserOptions: {
        project: true, // 开启 project 模式，能检查类型（神器）
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // 2. 官方 + TS 官方推荐规则（必须最先）
  js.configs.recommended,
  ...tseslint.configs.recommended, // 基础 TS 检查
  ...tseslint.configs.recommendedTypeChecked, // 开启类型检查（强烈推荐）
  ...tseslint.configs.stylisticTypeChecked, // 可选：TS 风格建议

  // 3. unicorn（大部分规则对 TS 也适用）
  unicorn.configs['recommended'],

  // 4. import 插件（支持 .ts/.tsx 路径解析）
  {
    plugins: { import: imports },
    rules: {
      ...imports.configs.recommended.rules,
      'import/order': 'off', // 我们用 perfectionist 排序，关闭内置
    },
    settings: {
      'import/resolver': {
        typescript: {}, // 自动读取 tsconfig.json 的 paths、baseUrl
        node: true, // 保留 node 解析
      },
    },
  },

  // 6. perfectionist（完美支持 TS）
  {
    plugins: { perfectionist },
    rules: {
      'perfectionist/sort-imports': [
        'warn',
        {
          groups: [
            'type', // type import 自动放最上面
            ['builtin', 'external'],
            'internal',
            'parent',
            'sibling',
            'index',
            'object',
            'unknown',
          ],
        },
      ],
      'perfectionist/sort-exports': 'warn',
    },
  },

  // 7. unused-imports（TS 下表现更好）
  {
    plugins: { 'unused-imports': unusedImports },
    rules: {
      'unused-imports/no-unused-imports': 'error',
      // @typescript-eslint/no-unused-vars 会被自动关闭
    },
  },

  // 8. 个人最常用的微调
  {
    rules: {
      // 关闭与 @typescript-eslint 重叠的原生规则
      'no-unused-vars': 'off',
      'no-undef': 'off',

      // 后端常见放宽
      'no-console': 'off', // 方便调试
      'no-underscore-dangle': 'off', // 允许下划线命名 如 __dirname

      // TS 项目常见放宽
      '@typescript-eslint/no-explicit-any': 'warn', // 只是 warn，不禁止 any
      '@typescript-eslint/no-non-null-assertion': 'warn', // 允许非空断言
      '@typescript-eslint/no-empty-object-type': 'off', // 允许空接口 interface {}
      '@typescript-eslint/consistent-type-imports': [
        'error', // 强制使用 import type
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
    },
  },
];
```

---

## 5. 配置 npm scripts

在 `package.json` 中添加 Lint 命令：

```diff
 "scripts": {
+    "lint": "eslint 'src/**/*.ts'",
+    "lint:fix": "eslint 'src/**/*.ts' --fix",
     "test": "echo \"Error: no test specified\" && exit 1"
   },
```

运行测试：

```bash
pnpm lint
pnpm lint:fix
```

---

## 6. 集成 Prettier

### 安装依赖

```bash
pnpm add -D prettier
```

> **💡 知识点：为什么不安装 `eslint-config-prettier`？**
>
> ESLint 在 v8.53.0 (2023年11月) 版本中正式宣布：**弃用（Deprecate）所有的代码格式化（Formatting）规则**。
>
> 官方博客指出：
> _"ESLint core formatting rules will be deprecated. We recommend you use a source code formatter instead... ESLint’s approach to formatting just doesn’t scale..."_ ([原文链接](https://eslint.org/blog/2023/10/deprecating-formatting-rules/))
>
> **结论**：现在不需要安装 `eslint-config-prettier` 来处理冲突，因为 ESLint 已经不再负责样式，格式化工作完全移交给 Prettier 即可。

### 配置文件 `prettier.config.mjs`

在根目录创建配置文件（使用 `.mjs` 格式以支持注释）：

```javascript
// prettier.config.mjs
export default {
  printWidth: 120, // 每行代码长度
  tabWidth: 2, // 每个 tab 相当于多少个空格
  useTabs: false, // 是否使用 tab 进行缩进
  singleQuote: true, // 使用单引号
  semi: true, // 语句末尾打印分号
  trailingComma: 'all', // 多行时尽可能打印尾随逗号
  bracketSpacing: true, // 对象大括号内两边是否有空格 { foo: bar }
  arrowParens: 'always', // 箭头函数参数总是包裹在括号中
  insertPragma: false, // 不插入 @format 标记
  endOfLine: 'lf', // 换行符使用 lf
};
```

### 添加 Prettier 脚本

```diff
 "scripts": {
+    "prettier": "prettier --write 'src/**/*.ts'",
     "lint": "eslint 'src/**/*.ts'",
     "lint:fix": "eslint 'src/**/*.ts' --fix",
     "test": "echo \"Error: no test specified\" && exit 1"
   },
```

---

## 7. IDE 自动化 (VS Code)

为了实现“保存时自动格式化”，需进行以下设置：

1.  安装插件：[**Prettier - Code formatter**](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
2.  在项目根目录创建或修改 `.vscode/settings.json`：

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```

现在，当你保存文件时，Prettier 会自动美化代码，ESLint 会自动修复逻辑规则问题。
