import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Stepper,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';

describe('UI primitives', () => {
  it('prevents interaction when Button is loading', () => {
    render(<Button loading>Saving</Button>);
    const btn = screen.getByRole('button', { name: 'Saving' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('connects Input label and error alert accessibly', () => {
    render(<Input label="Campus email" error="Use your university email" required />);
    const input = screen.getByLabelText(/Campus email/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Use your university email');
  });

  it('renders Stepper current step and allows selecting completed steps', async () => {
    const user = userEvent.setup();
    const onStepSelect = vi.fn();

    render(
      <Stepper
        currentStepIndex={1}
        onStepSelect={onStepSelect}
        steps={[
          { id: 'one', label: 'Info' },
          { id: 'two', label: 'Location' },
          { id: 'three', label: 'Review' },
        ]}
      />,
    );

    const items = screen.getAllByRole('listitem');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    await user.click(screen.getByRole('button', { name: /Info/ }));
    expect(onStepSelect).toHaveBeenCalledWith(0);
  });

  it('switches Tabs content on click', async () => {
    const user = userEvent.setup();

    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Tab A</TabsTrigger>
          <TabsTrigger value="b">Tab B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );

    expect(screen.getByText('Panel A')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Tab B' }));
    expect(screen.getByText('Panel B')).toBeInTheDocument();
  });

  it('opens and closes Dialog accessibly', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open modal</Button>
        </DialogTrigger>
        <DialogContent closeLabel="Dismiss">
          <DialogHeader>
            <DialogTitle>Verify item</DialogTitle>
            <DialogDescription>Private details stay hidden.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );

    await user.click(screen.getByRole('button', { name: 'Open modal' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Verify item')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
