import './globals.css';

// <html>/<body> 由 [locale]/layout.tsx 输出（带 lang 属性），这里只透传，
// 避免页面出现两层嵌套的 <html>，导致语言属性失效。
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
