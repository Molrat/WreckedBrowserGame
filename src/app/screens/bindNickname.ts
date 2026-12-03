import { loadNickname, saveNickname } from '@/app/profile/nickname';

// Keeps the nickname field and the stored nickname in step.
export function bindNickname(input: HTMLInputElement): void {
  input.value = loadNickname();
  input.addEventListener('change', () => {
    saveNickname(input.value);
    input.value = loadNickname();
  });
}
