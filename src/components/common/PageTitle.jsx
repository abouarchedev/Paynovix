export function PageTitle({ title, text, actions }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {actions && <div className="heading-actions d-flex flex-wrap">{actions}</div>}
    </div>
  )
}
