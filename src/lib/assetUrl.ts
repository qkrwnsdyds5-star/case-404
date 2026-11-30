/**
 * GitHub Pages 서브패스('/case-404/') 환경에서도 public/ 정적 리소스 경로가 깨지지 않도록
 * Vite의 BASE_URL을 안전하게 결합한다.
 */
export function resolvePublicAsset(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
