import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck, RichText } from '@wordpress/block-editor';
import { TextControl, TextareaControl, ToggleControl, Button, RadioControl } from '@wordpress/components';
import SiteUrlInput from './SiteUrlInput';
import useRowMotion from './useRowMotion';
import PostTypeMultiPicker from './PostTypeMultiPicker';

/**
 * Generic repeater UI for a block attribute holding an array of row objects.
 * The block-editor equivalent of the `repeater` field type in
 * inc/options.php — same sub-field vocabulary (text/textarea/image), separate
 * implementation since one runs in wp-admin and the other inside the block
 * editor's React tree.
 *
 * Rows lay out inline by default (`layout: 'row'`): each sub-field takes an
 * equal-width slot, with compact move-up/move-down/remove icon buttons at
 * the row's end. Sub-field labels render once, as column headers above the
 * rows, rather than repeating per row — `hideLabelFromVision` keeps them
 * screen-reader accessible on each control without rendering visually
 * twice.
 *
 * `layout: 'column'` stacks each row's sub-fields vertically instead —
 * there's no shared column header in that layout (it wouldn't line up with
 * anything), so each sub-field's own label renders visibly above its
 * control instead of being screen-reader-only.
 *
 * @param {Object}   props
 * @param {string}   props.label    Field group label.
 * @param {Object[]} props.value    Current rows.
 * @param {Function} props.onChange ( rows ) => void
 * @param {Object[]} props.fields   [ { name, label, type: 'text'|'number'|'date'|'time'|'timerange'|'posts'|'textarea'|'richtext'|'url'|'image'|'file'|'link'|'radio'|'repeater', help, mimeTypes, linkTarget, options } ]
 *                                  A `url` field is just the URL (SiteUrlInput, same type-ahead as `link`, no title).
 *                                  A `richtext` field is a RichText limited to `formats` (default bold, italic,
 *                                  link); the value is stored as HTML, so render it through wp_kses_post().
 *                                  A `repeater` field nests another repeater: it takes its own `fields`, `emptyRow`
 *                                  and optional `layout`, and edits the row's array of that name.
 *                                  The URL half of a `link` field is SiteUrlInput (type-ahead search of
 *                                  pages and posts, plain text when nothing matches).
 *                                  `linkTarget` (link fields only) adds an "open in new tab" toggle,
 *                                  storing `{name}Target` on the row — same opt-in shape as the
 *                                  top-level `link` field type's `link_target` option. `options`
 *                                  (radio fields only) is `[ { label, value } ]`, mirroring the
 *                                  top-level `select`/`radio` field types' options shape.
 * @param {Object}   props.emptyRow Shape of a freshly-added row, e.g. { stat: '', title: '' }.
 * @param {string}   [props.layout] 'row' (default) or 'column'.
 */
export default function RepeaterField( { label, value, onChange, fields, emptyRow, layout = 'row' } ) {
	const isColumn = 'column' === layout;
	const rows = value || [];

	function updateRow( index, patch ) {
		const next = rows.slice();
		next[ index ] = { ...next[ index ], ...patch };
		onChange( next );
	}

	// Adding, moving and removing rows, with a slide and highlight on a move and focus kept on the arrow used.
	const { keys, setRowRef, movedKey, addRow, moveRow, removeRow } = useRowMotion( rows, onChange );

	// Column layout has no shared column header, so image and file fields
	// need their own visible label (text-type fields get one from their control).
	function withColumnLabel( field, control ) {
		if ( ! isColumn ) {
			return control;
		}

		return (
			<div className="cb-istp2027-editor-field" key={ field.name }>
				<span className="cb-istp2027-editor-field__label">{ field.label }</span>
				{ control }
			</div>
		);
	}

	function confirmRemove( index ) {
		// eslint-disable-next-line no-alert -- a plain confirm() is enough
		// friction for an irreversible remove; no undo exists for this field.
		if ( window.confirm( __( 'Remove this row?', 'cb-istp2027' ) ) ) {
			removeRow( index );
		}
	}

	return (
		<div
			className={
				isColumn
					? 'cb-istp2027-repeater-field cb-istp2027-repeater-field--column'
					: 'cb-istp2027-repeater-field'
			}
		>
			<label className="cb-istp2027-editor-field__label">{ label }</label>
			{ ! isColumn && rows.length > 0 && (
				<div className="cb-istp2027-repeater-field__header">
					<span className="cb-istp2027-repeater-field__number-spacer" />
					{ fields.map( ( field ) => (
						<span
							key={ field.name }
							className={
								'image' === field.type || 'file' === field.type
									? 'cb-istp2027-repeater-field__header-cell cb-istp2027-repeater-field__header-cell--image'
									: 'cb-istp2027-repeater-field__header-cell'
							}
						>
							{ field.label }
						</span>
					) ) }
					<span className="cb-istp2027-repeater-field__row-actions-spacer" />
				</div>
			) }
			<div className="cb-istp2027-repeater-field__rows">
			{ rows.map( ( row, index ) => (
				<div
					className={ 'cb-istp2027-repeater-field__row' + ( keys[ index ] === movedKey ? ' is-moved' : '' ) }
					key={ keys[ index ] }
					ref={ setRowRef( keys[ index ] ) }
				>
					<span className="cb-istp2027-repeater-field__number">{ index + 1 }</span>
					{ fields.map( ( field ) => {
						if ( 'image' === field.type ) {
							return withColumnLabel(
								field,
								<MediaUploadCheck key={ field.name }>
									<MediaUpload
										onSelect={ ( media ) =>
											updateRow( index, {
												[ field.name ]: media.id,
												[ `${ field.name }Url` ]: media.url,
											} )
										}
										allowedTypes={ [ 'image' ] }
										value={ row[ field.name ] }
										render={ ( { open } ) => (
											<div className="cb-istp2027-repeater-field__image">
												{ row[ `${ field.name }Url` ] && (
													<img src={ row[ `${ field.name }Url` ] } alt="" />
												) }
												<Button variant="secondary" size="small" onClick={ open }>
													{ row[ field.name ]
														? __( 'Replace', 'cb-istp2027' )
														: __( 'Select', 'cb-istp2027' ) }
												</Button>
												{ row[ field.name ] ? (
													<Button
														variant="tertiary"
														size="small"
														isDestructive
														onClick={ () =>
															updateRow( index, {
																[ field.name ]: 0,
																[ `${ field.name }Url` ]: '',
															} )
														}
													>
														{ __( 'Remove', 'cb-istp2027' ) }
													</Button>
												) : null }
											</div>
										) }
									/>
								</MediaUploadCheck>
							);
						}

						if ( 'link' === field.type ) {
							return (
								<div className="cb-istp2027-repeater-field__link" key={ field.name }>
									<div className="cb-istp2027-repeater-field__link-pair">
										<TextControl
											label={ __( `${ field.label } Title`, 'cb-istp2027' ) }
											hideLabelFromVision={ ! isColumn }
											value={ row[ `${ field.name }Text` ] || '' }
											onChange={ ( v ) => updateRow( index, { [ `${ field.name }Text` ]: v } ) }
										/>
										<div className="cb-istp2027-repeater-field__link-url">
											<span className={ isColumn ? 'cb-istp2027-editor-field__label' : 'screen-reader-text' }>
												{ __( `${ field.label } URL`, 'cb-istp2027' ) }
											</span>
											<SiteUrlInput
												value={ row[ field.name ] }
												onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
											/>
										</div>
									</div>
									{ field.help && <p className="cb-istp2027-editor-field__help">{ field.help }</p> }
									{ field.linkTarget && (
										<ToggleControl
											label={ __( `Open ${ field.label } in a new tab`, 'cb-istp2027' ) }
											checked={ !! row[ `${ field.name }Target` ] }
											onChange={ ( v ) => updateRow( index, { [ `${ field.name }Target` ]: v } ) }
										/>
									) }
								</div>
							);
						}

						if ( 'file' === field.type ) {
							return withColumnLabel(
								field,
								<MediaUploadCheck key={ field.name }>
									<MediaUpload
										onSelect={ ( media ) =>
											updateRow( index, {
												[ field.name ]: media.id,
												[ `${ field.name }Name` ]: media.filename || media.title || '',
											} )
										}
										allowedTypes={ field.mimeTypes || [] }
										value={ row[ field.name ] }
										render={ ( { open } ) => (
											<div className="cb-istp2027-repeater-field__image">
												{ row[ `${ field.name }Name` ] && (
													<span className="cb-istp2027-repeater-field__file-name">
														{ row[ `${ field.name }Name` ] }
													</span>
												) }
												<Button variant="secondary" size="small" onClick={ open }>
													{ row[ field.name ]
														? __( 'Replace', 'cb-istp2027' )
														: __( 'Select', 'cb-istp2027' ) }
												</Button>
											</div>
										) }
									/>
								</MediaUploadCheck>
							);
						}

						if ( 'url' === field.type ) {
							return withColumnLabel(
								field,
								<div className="cb-istp2027-repeater-field__link-url" key={ field.name }>
									<span className="screen-reader-text">{ field.label }</span>
									<SiteUrlInput
										value={ row[ field.name ] }
										onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
									/>
									{ field.help && <p className="cb-istp2027-editor-field__help">{ field.help }</p> }
								</div>
							);
						}

						if ( 'richtext' === field.type ) {
							return withColumnLabel(
								field,
								<div className="cb-istp2027-repeater-field__richtext" key={ field.name }>
									<RichText
										tagName="div"
										className="cb-istp2027-editor-field__control"
										aria-label={ field.label }
										placeholder={ field.label }
										value={ row[ field.name ] || '' }
										onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
										allowedFormats={ field.formats || [ 'core/bold', 'core/italic', 'core/link' ] }
									/>
									{ field.help && <p className="cb-istp2027-editor-field__help">{ field.help }</p> }
								</div>
							);
						}

						if ( 'textarea' === field.type ) {
							return (
								<TextareaControl
									key={ field.name }
									label={ field.label }
									hideLabelFromVision={ ! isColumn }
									value={ row[ field.name ] || '' }
									onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
									help={ field.help }
								/>
							);
						}

						if ( 'radio' === field.type ) {
							return (
								<RadioControl
									key={ field.name }
									label={ field.label }
									hideLabelFromVision={ ! isColumn }
									selected={ row[ field.name ] || '' }
									options={ field.options || [] }
									onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
								/>
							);
						}

						if ( 'timerange' === field.type ) {
							// Start and end time side by side: `name` is the start, `endName` the end.
							return (
								<div className="cb-istp2027-repeater-field__pair" key={ field.name }>
									<TextControl
										type="time"
										label={ __( 'Start', 'cb-istp2027' ) }
										value={ row[ field.name ] || '' }
										onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
									/>
									<TextControl
										type="time"
										label={ __( 'End', 'cb-istp2027' ) }
										value={ row[ field.endName ] || '' }
										onChange={ ( v ) => updateRow( index, { [ field.endName ]: v } ) }
									/>
								</div>
							);
						}

						if ( 'posts' === field.type ) {
							// Several posts of one type, in order (e.g. the people at an event): stores an array of IDs.
							return (
								<div className="cb-istp2027-repeater-field__posts" key={ field.name }>
									<PostTypeMultiPicker
										label={ field.label }
										postType={ field.postType }
										value={ row[ field.name ] }
										onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
										help={ field.help }
									/>
								</div>
							);
						}

						if ( 'date' === field.type || 'time' === field.type ) {
							return (
								<TextControl
									key={ field.name }
									type={ field.type }
									label={ field.label }
									hideLabelFromVision={ ! isColumn }
									value={ row[ field.name ] || '' }
									onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
									help={ field.help }
								/>
							);
						}

						if ( 'number' === field.type ) {
							return (
								<TextControl
									key={ field.name }
									type="number"
									label={ field.label }
									hideLabelFromVision={ ! isColumn }
									value={ row[ field.name ] ?? '' }
									onChange={ ( v ) => updateRow( index, { [ field.name ]: '' === v ? '' : Number( v ) } ) }
									help={ field.help }
								/>
							);
						}

						if ( 'repeater' === field.type ) {
							// A repeater inside a row (e.g. a summit's documents): the same component,
							// stacked ('column') by default, editing this row's array.
							return (
								<div className="cb-istp2027-repeater-field__nested" key={ field.name }>
									<RepeaterField
										label={ field.label }
										value={ row[ field.name ] }
										onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
										fields={ field.fields }
										emptyRow={ field.emptyRow }
										layout={ field.layout || 'column' }
									/>
								</div>
							);
						}

						return (
							<TextControl
								key={ field.name }
								label={ field.label }
								hideLabelFromVision={ ! isColumn }
								value={ row[ field.name ] || '' }
								onChange={ ( v ) => updateRow( index, { [ field.name ]: v } ) }
								help={ field.help }
							/>
						);
					} ) }
					<div className="cb-istp2027-repeater-field__row-actions">
						<Button
							size="small"
							data-move="up"
							label={ __( 'Move up', 'cb-istp2027' ) }
							onClick={ () => moveRow( index, -1 ) }
							disabled={ 0 === index }
						>
							&#9650;
						</Button>
						<Button
							size="small"
							data-move="down"
							label={ __( 'Move down', 'cb-istp2027' ) }
							onClick={ () => moveRow( index, 1 ) }
							disabled={ index === rows.length - 1 }
						>
							&#9660;
						</Button>
						<Button
							size="small"
							isDestructive
							label={ __( 'Remove', 'cb-istp2027' ) }
							onClick={ () => confirmRemove( index ) }
						>
							&times;
						</Button>
					</div>
				</div>
			) ) }
			</div>
			<Button variant="primary" onClick={ () => addRow( emptyRow ) }>
				{ __( 'Add row', 'cb-istp2027' ) }
			</Button>
		</div>
	);
}
