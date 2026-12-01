import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import PostTypeMultiPicker from '../../_shared/PostTypeMultiPicker';
import LinkFields from '../../_shared/LinkFields';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, headingLevel, people } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="People" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Title (optional)', 'cb-istp2027' ) }
					value={ title }
					onChange={ ( value ) => setAttributes( { title: value } ) }
				/>
				<SelectControl
					label={ __( 'Title level', 'cb-istp2027' ) }
					value={ headingLevel }
					options={ [
						{ label: 'H2', value: 'h2' },
						{ label: 'H3', value: 'h3' },
					] }
					onChange={ ( value ) => setAttributes( { headingLevel: value } ) }
				/>
			</div>
			<PostTypeMultiPicker
				label={ __( 'Add a person', 'cb-istp2027' ) }
				postType="person"
				value={ people }
				onChange={ ( value ) => setAttributes( { people: value } ) }
				help={ __( 'Shown in the order listed here.', 'cb-istp2027' ) }
			/>
			<LinkFields attributes={ attributes } setAttributes={ setAttributes } />
		</EditorBlockShell>
	);
}
