// Compile-only synthetic fixture; not a generated or browser-tested application.
import {Button} from '@absoluteui/components/button';
import {TextInput} from '@absoluteui/components/text-input';

export function mountEmployeeForm(host: HTMLElement): () => void {
  const fieldHost = document.createElement('div');
  const saveHost = document.createElement('button');
  saveHost.type = 'button';
  saveHost.textContent = 'Save employee';
  host.append(fieldHost, saveHost);

  const field = TextInput.create(fieldHost, {
    label: 'Employee name',
    name: 'employeeName',
    required: true,
    maxLength: 100,
  });
  const button = Button.enhance(saveHost, {variant: 'primary'});
  const submit = () => {
    if (field.reportValidity()) {
      host.dispatchEvent(new CustomEvent('employee-submit', {detail: {name: field.value}}));
    }
  };
  saveHost.addEventListener('click', submit);
  return () => {
    saveHost.removeEventListener('click', submit);
    button.destroy();
    field.destroy();
    fieldHost.remove();
    saveHost.remove();
  };
}
