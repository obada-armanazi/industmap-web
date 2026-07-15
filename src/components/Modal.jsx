const Modal = ({ icon, title, description, buttonText, buttonColor, onConfirm, onCancel }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-icon">{icon}</div>
        <h2 className="modal-title">{title}</h2>
        <p className="modal-description">{description}</p>
        <button
          className="modal-btn-confirm"
          style={{ backgroundColor: buttonColor }}
          onClick={onConfirm}
        >
          {buttonText}
        </button>
        <button className="modal-btn-cancel" onClick={onCancel}>
          إلغاء
        </button>
      </div>
    </div>
  )
}

export default Modal
