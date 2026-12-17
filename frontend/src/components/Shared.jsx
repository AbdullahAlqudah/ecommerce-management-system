export function ProductImage({ row, size = 52 }) {
  return row.image_url
    ? <img className="product-image" src={row.image_url} alt={row.name} width={size} height={size} />
    : <span className="image-placeholder" style={{ width: size, height: size }} aria-label="No image"><i className="bi bi-image" /></span>;
}
export function Status({ value }) {
  return <span className={`status status-${value}`}>{value}</span>;
}
export function Loading() {
  return <div className="py-5 text-center" role="status"><span className="spinner-border spinner-border-sm me-2" />Loading...</div>;
}
