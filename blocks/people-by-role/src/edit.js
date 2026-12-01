import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { SelectControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import TermMultiPicker from '../../_shared/TermMultiPicker';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { roles, headingLevel } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="People by Role" textDomain="cb-istp2027">
			<TermMultiPicker
				label={ __( 'Add a role', 'cb-istp2027' ) }
				taxonomy="person_role"
				value={ roles }
				onChange={ ( value ) => setAttributes( { roles: value } ) }
				help={ __( 'Each role becomes a heading with its people under it, in the order listed. Leave empty to show every role that has people.', 'cb-istp2027' ) }
			/>
			<SelectControl
				label={ __( 'Role heading level', 'cb-istp2027' ) }
				value={ headingLevel }
				options={ [
					{ label: 'H2', value: 'h2' },
					{ label: 'H3', value: 'h3' },
				] }
				onChange={ ( value ) => setAttributes( { headingLevel: value } ) }
			/>
		</EditorBlockShell>
	);
}
