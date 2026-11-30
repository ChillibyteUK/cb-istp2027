import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';

/**
 * Single-image picker for a block's own attributes: a label, a thumbnail of
 * the current image, and Select/Replace + Remove buttons.
 *
 * @param {Object}   props
 * @param {string}   props.label     Field label.
 * @param {number}   props.id        Attachment ID (0 for none).
 * @param {string}   props.url       Attachment URL, for the thumbnail.
 * @param {Function} props.onSelect  Called with the chosen media object.
 * @param {Function} props.onClear   Called when Remove is pressed.
 */
export default function ImageField( { label, id, url, onSelect, onClear } ) {
	return (
		<div className="cb-istp2027-editor-field">
			<label className="cb-istp2027-editor-field__label">{ label }</label>
			<MediaUploadCheck>
				<MediaUpload
					onSelect={ onSelect }
					allowedTypes={ [ 'image' ] }
					value={ id }
					render={ ( { open } ) => (
						<div className="cb-istp2027-editor-field__control">
							{ url && (
								<img
									src={ url }
									alt=""
									style={ { maxWidth: '200px', display: 'block', marginBottom: '8px' } }
								/>
							) }
							<Button variant="secondary" onClick={ open }>
								{ url ? __( 'Replace image', 'cb-istp2027' ) : __( 'Select image', 'cb-istp2027' ) }
							</Button>
							{ url && (
								<Button variant="link" isDestructive onClick={ onClear } style={ { marginLeft: '12px' } }>
									{ __( 'Remove', 'cb-istp2027' ) }
								</Button>
							) }
						</div>
					) }
				/>
			</MediaUploadCheck>
		</div>
	);
}
