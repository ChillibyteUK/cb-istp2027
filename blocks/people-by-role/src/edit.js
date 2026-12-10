import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { decodeEntities } from '@wordpress/html-entities';
import { SelectControl, ToggleControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import TermMultiPicker from '../../_shared/TermMultiPicker';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { roles, headingLevel, hiddenRoles } = attributes;
	const hidden = Array.isArray( hiddenRoles ) ? hiddenRoles : [];

	// The roles the block will show: the chosen ones, or every role when none are chosen.
	const terms = useSelect(
		( select ) => select( coreStore ).getEntityRecords( 'taxonomy', 'person_role', { per_page: 100, hide_empty: false, orderby: 'id', order: 'asc' } ) || [],
		[]
	);
	const shown = roles.length ? roles.map( ( id ) => terms.find( ( t ) => t.id === id ) ).filter( Boolean ) : terms;
	const toggleHeading = ( id, show ) => setAttributes( { hiddenRoles: show ? hidden.filter( ( h ) => h !== id ) : [ ...hidden, id ] } );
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
			{ shown.length > 0 && (
				<div className="cb-istp2027-editor-field">
					<span className="cb-istp2027-editor-field__label">{ __( 'Role headings', 'cb-istp2027' ) }</span>
					{ shown.map( ( term ) => (
						<ToggleControl
							key={ term.id }
							label={ decodeEntities( term.name ) }
							help={ hidden.includes( term.id ) ? __( 'Heading hidden on screen (still read out by screen readers).', 'cb-istp2027' ) : undefined }
							checked={ ! hidden.includes( term.id ) }
							onChange={ ( show ) => toggleHeading( term.id, show ) }
						/>
					) ) }
				</div>
			) }
		</EditorBlockShell>
	);
}
