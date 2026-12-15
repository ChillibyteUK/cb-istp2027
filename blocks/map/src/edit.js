import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { TextControl, TextareaControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';

/**
 * Accept either the bare embed link or the whole <iframe> snippet Google gives
 * ("Share → Embed a map"): pull out the src so editors can paste whichever.
 */
function srcFrom( value ) {
	const match = /src\s*=\s*["']([^"']+)["']/i.exec( value );
	return match ? match[ 1 ] : value.trim();
}

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, address, embedUrl, mapTitle } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );
	const valid = ! embedUrl || /^https:\/\/www\.google\.com\/maps\/embed/.test( embedUrl );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Map" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Title (h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-istp2027-editor-field">
				<label className="cb-istp2027-editor-field__label">{ __( 'Address', 'cb-istp2027' ) }</label>
				<RichText
					tagName="div"
					className="cb-istp2027-editor-field__control"
					aria-label={ __( 'Address', 'cb-istp2027' ) }
					placeholder={ __( 'Address (Shift+Enter for a new line)', 'cb-istp2027' ) }
					value={ address }
					onChange={ ( value ) => setAttributes( { address: value } ) }
					allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
				/>
			</div>
			<TextareaControl
				label={ __( 'Google Maps embed link', 'cb-istp2027' ) }
				help={
					valid
						? __( 'On Google Maps: Share → Embed a map → copy the link (or the whole iframe code; only the link is used).', 'cb-istp2027' )
						: __( 'This is not a Google Maps embed link (it should start https://www.google.com/maps/embed), so the map will not show.', 'cb-istp2027' )
				}
				value={ embedUrl }
				onChange={ ( value ) => setAttributes( { embedUrl: srcFrom( value ) } ) }
			/>
			<TextControl
				label={ __( 'Map description (for screen readers)', 'cb-istp2027' ) }
				help={ __( 'e.g. "Map showing the location of Central Hall Westminster". Defaults to the title.', 'cb-istp2027' ) }
				value={ mapTitle }
				onChange={ ( value ) => setAttributes( { mapTitle: value } ) }
			/>
		</EditorBlockShell>
	);
}
