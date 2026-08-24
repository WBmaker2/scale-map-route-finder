import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

async function reachMissionTwoCompare() {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole('button', { name: /미션 2 제한 시간 안에 도서관/ }));
  await user.click(screen.getByRole('button', { name: '확인했어요' }));

  const answer = async (value: string, nextButton: string) => {
    const input = screen.getByRole('spinbutton', { name: /실제 거리/ });
    await user.clear(input);
    await user.type(input, value);
    await user.click(screen.getByRole('button', { name: nextButton }));
  };

  await answer('200', '다음 구간');
  await answer('200', '다음 구간');
  await answer('600', '다음: 경로 비교');
  return user;
}

describe('ScaleMapRouteFinderApp', () => {
  it('shows dimensionally valid formulas in training and mission guidance', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '탐험 시작하기' }));

    expect(screen.getByText('계산식: 2 × 100m = ?m')).toBeInTheDocument();
    expect(screen.queryByText(/2cm × 100m/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '처음으로' }));
    await user.click(
      screen.getByRole('button', { name: /미션 1 학교까지 가장 짧은 길/ }),
    );

    expect(screen.getByText('예: 3 × 100m = 300m')).toBeInTheDocument();
    expect(screen.queryByText(/3cm × 100m/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '확인했어요' }));

    expect(screen.getByText('계산식: 3 × 100m = ?m')).toBeInTheDocument();
    expect(screen.queryByText(/3cm × 100m/)).not.toBeInTheDocument();
  });

  it('opens an accessible update dialog and restores focus on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    const updateButton = screen.getByRole('button', { name: '업데이트 내역' });

    await user.click(updateButton);

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(updateButton).toHaveFocus();
  });

  it('explains why a time-valid but slower route is incomplete', async () => {
    const user = await reachMissionTwoCompare();

    await user.click(screen.getAllByRole('button', { name: '선택' })[0]);
    await user.click(screen.getByRole('button', { name: '결과 보기' }));

    expect(
      screen.getByText('시간 제한은 지켰지만 더 빠른 경로가 있어요.'),
    ).toBeInTheDocument();
    expect(screen.getByText('학습 확인')).toBeInTheDocument();
    expect(screen.getByText('2/4')).toBeInTheDocument();
  });

  it('completes mission 2 when the fastest valid route is selected', async () => {
    const user = await reachMissionTwoCompare();

    await user.click(screen.getAllByRole('button', { name: '선택' })[1]);
    await user.click(screen.getByRole('button', { name: '결과 보기' }));

    expect(screen.getByText('목적에 맞는 경로를 선택했어요!')).toBeInTheDocument();
    expect(screen.getByText('미션 2 완료')).toBeInTheDocument();
  });
});
