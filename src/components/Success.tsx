export default function Success({ text }: { text: string }) {
  return text ? <p className="alert alert--success" role="status">{text}</p> : null;
}
