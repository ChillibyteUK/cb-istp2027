import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl, ToggleControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, headingLevel, showExcerpt } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Latest News" textDomain="cb-istp2027">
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
			<ToggleControl
				label={ __( 'Show the excerpt on each card', 'cb-istp2027' ) }
				checked={ showExcerpt }
				onChange={ ( value ) => setAttributes( { showExcerpt: value } ) }
			/>
			<p className="description">
				{ __( 'Shows the three most recent posts, with an "All news" button to the posts page (Settings → Reading).', 'cb-istp2027' ) }
			</p>
		</EditorBlockShell>
	);
}
