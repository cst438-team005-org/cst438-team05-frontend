import { useState, useRef } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

/*
 * Dialog for editing the title and due date of an existing assignment.
 *
 * props
 *   editAssignment - required.  the AssignmentDTO to edit
 *                    { id, title, dueDate, courseId, secId, secNo }
 *   onClose        - callback invoked when the dialog is closed so that the
 *                    parent component (AssignmentsView) can refresh its list.
 */
const AssignmentUpdate = ({ editAssignment, onClose }) => {

  const [message, setMessage] = useState('');
  const [assignment, setAssignment] = useState({});
  const dialogRef = useRef();

  /*
   *  dialog for edit of an assignment
   */
  const editOpen = () => {
    setMessage('');
    setAssignment(editAssignment);
    dialogRef.current.showModal();
  };

  const editClose = () => {
    dialogRef.current.close();
    if (onClose) {
      onClose();
    }
  };

  const editChange = (event) => {
    setAssignment({ ...assignment, [event.target.name]: event.target.value });
  };

  const onSave = async () => {
    if (assignment.title === '' || assignment.dueDate === '') {
      setMessage('Title and due date are required.');
      return;
    }
    try {
      const response = await fetch(`${GRADEBOOK_URL}/assignments`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
        body: JSON.stringify(assignment),
      });
      if (response.ok) {
        setMessage('assignment saved');
      } else {
        const rc = await response.json();
        setMessage(rc);
      }
    } catch (err) {
      setMessage(err);
    }
  };

  return (
    <>
      <button id="editAssignmentButton" onClick={editOpen}>Edit</button>
      <dialog ref={dialogRef} >
        <h2>Edit Assignment</h2>
        <Messages response={message} />
        <table className="Center">
          <tbody>
            <tr>
              <td>Assignment Id:</td>
              <td>
                <input type="text" name="id" value={assignment.id ?? ''} readOnly />
              </td>
            </tr>
            <tr>
              <td>Title:</td>
              <td>
                <input type="text" id="title" name="title" value={assignment.title ?? ''}
                  placeholder="assignment title" onChange={editChange} />
              </td>
            </tr>
            <tr>
              <td>Due Date:</td>
              <td>
                <input type="date" id="dueDate" name="dueDate" value={assignment.dueDate ?? ''}
                  placeholder="yyyy-mm-dd" onChange={editChange} />
              </td>
            </tr>
          </tbody>
        </table>
        <br />
        <button id="closeEditAssignment" onClick={editClose}>Close</button>
        <button id="saveEditAssignment" onClick={onSave}>Save</button>
      </dialog>
    </>
  )
}

export default AssignmentUpdate;
