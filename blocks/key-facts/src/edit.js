import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { items } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Key Facts" textDomain="cb-istp2027">
			<RepeaterField
				label={ __( 'Facts', 'cb-istp2027' ) }
				value={ items }
				onChange={ ( value ) => setAttributes( { items: value } ) }
				fields={ [
					{ name: 'icon', label: __( 'Icon (SVG or PNG)', 'cb-istp2027' ), type: 'image' },
					{ name: 'label', label: __( 'Label (e.g. When)', 'cb-istp2027' ), type: 'text' },
					{ name: 'value', label: __( 'Value (e.g. 9–11 March)', 'cb-istp2027' ), type: 'text' },
				] }
				emptyRow={ { icon: 0, iconUrl: '', label: '', value: '' } }
			/>
		</EditorBlockShell>
	);
}
