import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';

// Mirrors cb_istp2027_get_vimeo_embed_url() closely enough to flag a bad link as it's typed.
const VIMEO = /^https?:\/\/(www\.)?(player\.)?vimeo\.com\/.*\d{5,}/i;

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { url, videoTitle, caption } = attributes;
	const blockProps = useBlockProps( { className: 'cb-istp2027-editor-block' } );
	const invalid = url && ! VIMEO.test( url );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Vimeo Video" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Vimeo link', 'cb-istp2027' ) }
				type="url"
				value={ url }
				placeholder="https://vimeo.com/123456789"
				help={ invalid ? __( 'That doesn’t look like a Vimeo video link.', 'cb-istp2027' ) : __( 'Paste the video’s Vimeo page link. Unlisted links work too.', 'cb-istp2027' ) }
				onChange={ ( value ) => setAttributes( { url: value } ) }
			/>
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Video title (for screen readers)', 'cb-istp2027' ) }
					value={ videoTitle }
					onChange={ ( value ) => setAttributes( { videoTitle: value } ) }
				/>
				<TextControl
					label={ __( 'Caption (optional)', 'cb-istp2027' ) }
					value={ caption }
					onChange={ ( value ) => setAttributes( { caption: value } ) }
				/>
			</div>
		</EditorBlockShell>
	);
}
