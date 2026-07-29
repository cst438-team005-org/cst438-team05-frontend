import { useState, useRef } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

/*
 * Dialog for adding a new assignment to a section.
 *
 * props
 *   secNo    - required.  section number the assignment belongs to.
 *   courseId - optional.  used only to complete the AssignmentDTO sent to the server.
 *   secId    - optional.  used only to complete the AssignmentDTO sent to the server.
 *   onClose  - callback invoked when the dialog is closed so that the
 *              parent component (AssignmentsView) can refresh its list.
 */
const AssignmentAdd = ({ onClose, secNo, courseId = '', secId = 0 }) => {

  const [message, setMessage] = useState('');
  const [assignment, setAssignment] = useState({ id: 0, title: '', dueDate: '', courseId: courseId, secId: secId, secNo: secNo });
  const dialogRef = useRef();

  /*
   *  dialog for add assignment
   */
  const editOpen = () => {
    setMessage('');
    setAssignment({ id: 0, title: '', dueDate: '', courseId: courseId, secId: secId, secNo: secNo });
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
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
        body: JSON.stringify(assignment),
      });
      if (response.ok) {
        const rc = await response.json();
        setMessage('assignment added id=' + rc.id);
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
      <button id="addAssignmentButton" onClick={editOpen}>Add Assignment</button>
      <dialog ref={dialogRef} >
        <h2>Add Assignment</h2>
        <Messages response={message} />
        <table className="Center">
          <tbody>
            <tr>
              <td>Title:</td>
              <td>
                <input type="text" id="title" name="title" value={assignment.title}
                  placeholder="assignment title" onChange={editChange} />
              </td>
            </tr>
            <tr>
              <td>Due Date:</td>
              <td>
                <input type="date" id="dueDate" name="dueDate" value={assignment.dueDate}
                  placeholder="yyyy-mm-dd" onChange={editChange} />
              </td>
            </tr>
          </tbody>
        </table>
        <br />
        <button id="closeAddAssignment" onClick={editClose}>Close</button>
        <button id="saveAddAssignment" onClick={onSave}>Save</button>
      </dialog>
    </>
  )
}

export default AssignmentAdd;
