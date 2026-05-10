import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../../components/ErrorBoundary';

const consoleErrorMock = vi
  .spyOn(console, 'error')
  .mockImplementation(() => {});

const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) throw new Error('Test error');
  return <div>No error</div>;
};

const SyncErrorComponent = () => {
  throw new Error('Synchronous error');
};

const ConditionalErrorComponent = ({ showError }: { showError: boolean }) => (
  <div>
    {showError ? <ThrowError shouldThrow={true} /> : <div>Safe content</div>}
  </div>
);

describe('ErrorBoundary Component', () => {
  beforeEach(() => {
    consoleErrorMock.mockClear();
  });

  it('should render children when there is no error', () => {
    render(
      <ErrorBoundary>
        <div>Child content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Child content')).toBeInTheDocument();
  });

  it('should not display error UI without errors', () => {
    render(
      <ErrorBoundary>
        <div>Working content</div>
      </ErrorBoundary>
    );

    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('should display error UI when child throws error', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(
      screen.getByText('Please refresh the page or try again.')
    ).toBeInTheDocument();
  });

  it('should catch error thrown in child component', () => {
    const { container } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(container.innerHTML).toContain('Something went wrong');
  });

  it('should catch synchronous errors in child components', () => {
    render(
      <ErrorBoundary>
        <SyncErrorComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should log error message when error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(consoleErrorMock).toHaveBeenCalled();
  });

  it('should display error message with proper styling', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    const errorDiv = screen.getByText('Something went wrong').closest('div');
    expect(errorDiv).toHaveStyle({ padding: '10px', textAlign: 'center' });
  });

  it('should display heading in error state', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Something went wrong');
  });

  it('should render with multiple children', () => {
    render(
      <ErrorBoundary>
        <div>Child 1</div>
        <div>Child 2</div>
        <div>Child 3</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Child 1')).toBeInTheDocument();
    expect(screen.getByText('Child 2')).toBeInTheDocument();
    expect(screen.getByText('Child 3')).toBeInTheDocument();
  });

  it('should handle multiple error boundary instances independently', () => {
    render(
      <>
        <ErrorBoundary>
          <div>Boundary 1 - OK</div>
        </ErrorBoundary>
        <ErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      </>
    );

    expect(screen.getByText('Boundary 1 - OK')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should transition from no error to error state', () => {
    const { rerender } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('No error')).toBeInTheDocument();

    rerender(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should work correctly with conditional error components', () => {
    const { rerender } = render(
      <ErrorBoundary>
        <ConditionalErrorComponent showError={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Safe content')).toBeInTheDocument();

    rerender(
      <ErrorBoundary>
        <ConditionalErrorComponent showError={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should display error page refresh suggestion', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Please refresh the page/i)).toBeInTheDocument();
  });
});
