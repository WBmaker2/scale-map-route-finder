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

async function reachMissionOneCompare() {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole('button', { name: /미션 1 학교까지 가장 짧은 길/ }));
  await user.click(screen.getByRole('button', { name: '확인했어요' }));

  const answers = ['300', '200', '600', '400', '400'];
  for (const [index, value] of answers.entries()) {
    const input = screen.getByRole('spinbutton', { name: /실제 거리/ });
    await user.clear(input);
    await user.type(input, value);
    await user.click(
      screen.getByRole('button', {
        name: index === answers.length - 1 ? '다음: 경로 비교' : '다음 구간',
      }),
    );
  }

  return user;
}

async function reachMissionFiveCompare() {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole('button', { name: /미션 5 목적이 다른 두 사람/ }));
  await user.click(screen.getByRole('button', { name: '확인했어요' }));

  const answers = ['200', '200', '400'];
  for (const [index, value] of answers.entries()) {
    const input = screen.getByRole('spinbutton', { name: /실제 거리/ });
    await user.clear(input);
    await user.type(input, value);
    await user.click(
      screen.getByRole('button', {
        name: index === answers.length - 1 ? '다음: 경로 비교' : '다음 구간',
      }),
    );
  }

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

  it('returns an incomplete route choice to the comparison step without losing measurements', async () => {
    const user = await reachMissionOneCompare();

    await user.click(screen.getAllByRole('button', { name: '선택' })[1]);
    await user.click(screen.getByRole('button', { name: '결과 보기' }));

    expect(screen.getByText('이 경로보다 실제 거리가 짧은 경로가 있어요.')).toBeInTheDocument();
    const retryButton = screen.getByRole('button', { name: '경로 다시 비교' });
    expect(retryButton).toHaveClass('gi-pulse');

    await user.click(retryButton);

    expect(screen.getByRole('heading', { name: '경로 비교' })).toHaveFocus();
    expect(screen.getByText('500m')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '선택됨' })).toBeInTheDocument();
  });

  it('moves focus to the new screen heading and next segment input', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /미션 2 제한 시간 안에 도서관/ }));
    expect(screen.getByRole('heading', { name: '축척 확인' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: '확인했어요' }));
    expect(screen.getByRole('heading', { name: '구간 측정 · 환산' })).toHaveFocus();

    const input = screen.getByRole('spinbutton', { name: /실제 거리/ });
    await user.type(input, '200');
    await user.click(screen.getByRole('button', { name: '다음 구간' }));

    expect(screen.getByRole('spinbutton', { name: /언덕에서 도서관/ })).toHaveFocus();
  });

  it('describes mission endpoints from the data and keeps dual-persona tabs accessible', async () => {
    const user = await reachMissionFiveCompare();

    const map = screen.getByRole('img', {
      name: '가상 지도 별빛 마을, 집에서 가게까지',
    });
    expect(map).toBeInTheDocument();
    expect(screen.getByText(/집에서 가게까지 이어지는/)).toBeInTheDocument();
    expect(screen.queryByText(/집, 도착를/)).not.toBeInTheDocument();

    const table = screen.getByRole('table', { name: '배달원이 고를 경로 비교표' });
    expect(screen.getByRole('tabpanel')).toHaveAttribute(
      'aria-labelledby',
      'persona-tab-delivery',
    );
    expect(table).toBeInTheDocument();
    expect(screen.queryByText('delivery')).not.toBeInTheDocument();
    expect(screen.queryByText('child')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: '배달원' }));
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: '어린이' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: '어린이' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tabpanel')).toHaveAttribute(
      'aria-labelledby',
      'persona-tab-child',
    );
  });

  it('uses a data-driven endpoint description for the two-scale mission', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /미션 4 축척이 다른 두 지도/ }));

    expect(
      screen.getByRole('img', { name: '가상 지도 별빛 마을, 출발에서 도착까지' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/출발에서 도착까지 이어지는/)).toBeInTheDocument();
  });
});
