import { __ } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';
import { PluginDocumentSettingPanel } from '@wordpress/editor';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useEntityProp, store as coreStore } from '@wordpress/core-data';

/**
 * "Page icon" panel in the page editor's document sidebar: an optional icon
 * (SVG or PNG) stored as the page meta `cb_istp2027_icon` (an attachment ID,
 * registered in inc/editor.php). The Explore block's automatic mode shows it
 * on the link card for this page. Pages only.
 *
 * Built by the same webpack config as the blocks (blocks/*\/src/index.js) and
 * enqueued globally from inc/editor.php — like blocks/_editor-formats, this
 * folder has no block.json, so it isn't a registered block.
 */
function PageIconPanel() {
	const postType = useSelect( ( select ) => select( 'core/editor' ).getCurrentPostType(), [] );
	const [ meta, setMeta ] = useEntityProp( 'postType', postType, 'meta' );
	const iconId = Number( meta?.cb_istp2027_icon ) || 0;

	const media = useSelect(
		( select ) => ( iconId ? select( coreStore ).getMedia( iconId ) : null ),
		[ iconId ]
	);

	if ( 'page' !== postType ) {
		return null;
	}

	return (
		<PluginDocumentSettingPanel name="cb-istp2027-page-icon" title={ __( 'Page icon', 'cb-istp2027' ) }>
			<p className="description" style={ { marginTop: 0 } }>
				{ __( 'Shown on this page’s card in an Explore block (automatic mode). Optional.', 'cb-istp2027' ) }
			</p>
			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={ [ 'image' ] }
					value={ iconId }
					onSelect={ ( item ) => setMeta( { ...meta, cb_istp2027_icon: item.id } ) }
					render={ ( { open } ) => (
						<div>
							{ media?.source_url && (
								<img
									src={ media.source_url }
									alt=""
									style={ { display: 'block', maxWidth: '64px', maxHeight: '64px', marginBottom: '8px', background: '#f0f0f0', padding: '8px' } }
								/>
							) }
							<Button variant="secondary" onClick={ open }>
								{ iconId ? __( 'Replace icon', 'cb-istp2027' ) : __( 'Select icon', 'cb-istp2027' ) }
							</Button>
							{ iconId > 0 && (
								<Button
									variant="link"
									isDestructive
									style={ { marginLeft: '12px' } }
									onClick={ () => setMeta( { ...meta, cb_istp2027_icon: 0 } ) }
								>
									{ __( 'Remove', 'cb-istp2027' ) }
								</Button>
							) }
						</div>
					) }
				/>
			</MediaUploadCheck>
		</PluginDocumentSettingPanel>
	);
}

registerPlugin( 'cb-istp2027-page-icon', { render: PageIconPanel } );
