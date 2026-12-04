'use client';

import NextError from 'next/error';

// 根布局只透传 children，未匹配到任何路由时需要自行输出 <html>/<body>
export default function NotFound() {
  return (
    <html lang="en">
      <body>
        <NextError statusCode={404} />
      </body>
    </html>
  );
}
