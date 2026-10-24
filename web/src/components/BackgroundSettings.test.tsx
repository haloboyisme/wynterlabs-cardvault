import {render,screen,fireEvent} from '@testing-library/react';
import {it,expect,vi} from 'vitest';
import {BackgroundSettings} from './BackgroundSettings';
import {BACKGROUNDS,backgroundDefaults,backgroundSettings} from '../lib/backgrounds';
it('filters without changing selection and preserves uploads when selecting a scene',()=>{
 const onChange=vi.fn();const value={...backgroundDefaults,preset:'magic',upload:'data:image/png;base64,YQ==',still:'data:image/png;base64,YQ==',opacity:.5};
 render(<BackgroundSettings value={value} onChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Holidays',exact:true}));
 expect(onChange).not.toHaveBeenCalled();
 expect(screen.queryByRole('button',{name:'Magic · five mana realms'})).toBeNull();
 expect(screen.getByText('Selected: Magic · five mana realms')).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Halloween · moonlit pumpkins'}));
 expect(onChange).toHaveBeenCalledWith({...value,preset:'holiday-halloween'});
 expect(screen.getByLabelText('Upload background')).toBeVisible();
 expect(screen.getByRole('button',{name:'Reset background'})).toBeVisible();
});
it('retains all new and original preset identifiers',()=>{
 expect(BACKGROUNDS).toHaveLength(16);
 for(const b of BACKGROUNDS)expect(backgroundSettings({preset:b.id}).preset).toBe(b.id);
 expect(new Set(BACKGROUNDS.map(b=>b.id)).size).toBe(16);
});
