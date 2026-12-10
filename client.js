window.__ModuleLoader__.load({
  id: 'dsh-approval-notes',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const SEQ = /^第\s*\d+\s*次$/;
    const THEME = {
      border: 'var(--dsw-alias-border-l1, #2b2f36)',
      muted: 'var(--dsw-alias-label-caption, #8e939c)',
      accent: 'var(--dsw-alias-state-business-primary, #5b8cff)',
      chipBg: 'rgba(91, 140, 255, 0.14)',
      surface: 'rgba(255, 255, 255, 0.025)',
    };

    // Mount order stands in for document order: the note mounted last is the
    // newest one, so it stays open while every earlier note folds to one line.
    let seq = 0;
    const listeners = new Set();
    function announce(id) {
      for (const listener of listeners) listener(id);
    }

    /** Split the fence body into a title and labelled rows. */
    function parse(code) {
      const title = { seq: '', action: '' };
      const rows = [];
      for (const raw of String(code).split('\n')) {
        const line = raw.trim();
        if (line === '') continue;
        const bar = line.indexOf('|');
        if (bar > 0) {
          const key = line.slice(0, bar).trim();
          const value = line.slice(bar + 1).trim();
          if (SEQ.test(key) && title.action === '') {
            title.seq = key;
            title.action = value;
            continue;
          }
          if (value !== '') rows.push({ key, value });
          continue;
        }
        const labelled = line.match(/^[-*]?\s*\*\*(.+?)\*\*\s*[：:]\s*(.*)$/);
        if (labelled) {
          rows.push({ key: labelled[1].trim(), value: labelled[2].trim() });
          continue;
        }
        if (title.action === '') title.action = line;
      }
      return { title, rows };
    }

    const chip = {
      background: THEME.chipBg,
      color: THEME.accent,
      fontSize: '0.82em',
      fontWeight: 600,
      letterSpacing: '.06em',
      padding: '1px 7px',
      borderRadius: '5px',
      whiteSpace: 'nowrap',
    };

    // Three fixed zones shared by the header and every body row, so the chip,
    // the dashes, the sequence and the labels line up by construction.
    const CELL_GUTTER = {
      display: 'flex', alignItems: 'baseline', minWidth: 0,
      color: THEME.muted, whiteSpace: 'nowrap', paddingRight: '6px',
    };
    const CELL_LABEL = {
      color: THEME.muted, whiteSpace: 'nowrap', minWidth: 0,
      overflow: 'hidden', textOverflow: 'ellipsis',
    };
    const CELL_VALUE = { minWidth: 0, paddingLeft: '10px' };

    function ApprovalNote(props) {
      const [id] = React.useState(() => {
        seq += 1;
        return seq;
      });
      const [open, setOpen] = React.useState(true);
      const touched = React.useRef(false);
      const parsed = React.useMemo(() => parse(props.code), [props.code]);

      React.useEffect(() => {
        const listener = (nextId) => {
          if (!touched.current) setOpen(nextId === id);
        };
        listeners.add(listener);
        announce(id);
        return () => {
          listeners.delete(listener);
        };
      }, [id]);

      // Incomplete bodies would parse as noise; keep the plain code block until settled.
      if (props.streaming) return props.children;
      const { title, rows } = parsed;
      if (rows.length === 0 && title.action === '') return props.children;

      const toggle = () => {
        touched.current = true;
        setOpen((value) => !value);
      };
      const onKeyDown = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        toggle();
      };

      const bodyCells = open
        ? rows.flatMap((row, index) => [
          h('span', { key: 'g' + index, style: CELL_GUTTER }, h('span', {
            style: {
              flex: '1', minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap',
              opacity: 0.22, letterSpacing: '0',
            },
          }, '\u2014'.repeat(60))),
          h('span', { key: 'k' + index, style: CELL_LABEL }, row.key),
          h('span', { key: 'v' + index, style: CELL_VALUE }, row.value),
        ])
        : [];

      const seqLabel = title.seq.replace(/\s+/g, '');

      return h('div', {
        role: 'button',
        tabIndex: 0,
        'aria-expanded': open,
        onClick: toggle,
        onKeyDown,
        style: {
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
          border: '1px solid ' + THEME.border,
          borderLeft: '3px solid ' + THEME.accent,
          borderRadius: '10px',
          background: THEME.surface,
          padding: open ? '13px 16px 14px' : '8px 13px',
          margin: '12px 0',
          fontSize: '1em',
          lineHeight: 1.65,
          cursor: 'pointer',
          outline: 'none',
        },
      },
      h('span', {
        style: {
          flex: 'none', width: '10px', color: THEME.muted, fontSize: '0.7em',
          marginTop: '0.45em', transition: 'transform .15s ease',
          transform: open ? 'rotate(90deg)' : 'none',
        },
        'aria-hidden': true,
      }, '\u25B8'),
      h('div', {
        style: {
          flex: '1',
          minWidth: 0,
          display: 'grid',
          gridTemplateColumns: '3em 4em 1fr',
          rowGap: '6px',
          alignItems: 'baseline',
        },
      },
      h('span', { style: CELL_GUTTER }, h('span', { style: chip }, '审批')),
      h('span', { style: { ...CELL_LABEL, display: 'flex', alignItems: 'baseline', gap: '6px' } },
        h('span', { style: { flex: 'none' } }, seqLabel),
        seqLabel === '' ? null : h('span', {
          style: {
            flex: '1', minWidth: 0, height: 0,
            borderBottom: '1.5px solid ' + THEME.muted,
            opacity: 0.45,
          },
        })),
      h('span', {
        style: {
          ...CELL_VALUE,
          fontWeight: 600,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: open ? 'normal' : 'nowrap',
        },
      }, title.action),
      bodyCells));
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
          name: 'conversation.chat.markdown.fence',
          key: 'approval',
          id: 'dsh-approval-notes',
        }, ApprovalNote));
      },
    };
  },
});
