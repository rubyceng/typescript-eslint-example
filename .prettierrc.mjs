export default {
  // 每行代码长度（默认120）
  printWidth: 120,
  // 每个tab相当于多少个空格（默认2）
  tabWidth: 2,
  // 是否使用tab进行缩进（默认false）
  useTabs: false,
  // 使用单引号而不是双引号（默认false）
  singleQuote: true,
  // 是否在语句末尾打印分号（默认true）
  semi: true,
  // 尾随逗号（es5|none|all），es5 包括es5中的数组、对象，all 包括函数对象等
  trailingComma: 'all',
  // 对象大括号内两边是否有空格（默认true）
  // e.g. { foo: bar }
  bracketSpacing: true,
  // 箭头函数参数是否总是包裹在括号中 "always" | "avoid"
  arrowParens: 'always',
  // 在文件顶部插入一个特殊的 @format 标记，以表明该文件已被Prettier格式化
  insertPragma: false,
  // 换行符 "lf" | "crlf" | "cr" | "auto"
  endOfLine: 'lf',
};
