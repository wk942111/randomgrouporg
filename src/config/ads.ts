/**
 * 广告配置：全站广告只改这一个文件。
 *
 * 1. ADSENSE_CLIENT 填 AdSense 发布商 ID（ca-pub- 开头）。填好后全站加载 AdSense 代码，
 *    并自动输出验证用的 meta 标签和 /ads.txt；留空则三者都不输出。
 * 2. AD_SLOT_IDS 填各广告位对应的广告单元 ID（data-ad-slot，一串数字）。
 *    留空的广告位不显示，也不占位置，可以只开其中几个。
 *
 * 想在本地查看广告位的位置和大小，用 ADS_PREVIEW=1 启动，会显示灰色占位框。
 */
export const ADSENSE_CLIENT: string = 'ca-pub-5773143089347649';

export type AdPosition = 'top' | 'belowTool' | 'inContent' | 'bottom';

export const AD_SLOT_IDS: Record<AdPosition, string> = {
  /** 标题下方、工具上方的横幅：电脑 728×90，手机 320×100 */
  top: '',
  /** 工具和“更多工具”下方：电脑最大 970×250，手机最大 336×280 */
  belowTool: '',
  /** “使用方法”与“使用场景”之间，尺寸同上 */
  inContent: '',
  /** 常见问题与相关工具之间，尺寸同上 */
  bottom: '',
};
