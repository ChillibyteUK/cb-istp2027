import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { TextControl, TextareaControl, RadioControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { badge, badgeStyle, title, revealTitle, revealList, listIcon, moreLabel, lessLabel } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'cb-istp2027-editor-field__control cb-istp2027-inner-content' },
		{
			allowedBlocks: [ 'core/paragraph', 'core/list', 'core/heading', 'core/spacer' ],
			template: [ [ 'core/paragraph' ] ],
			templateLock: false,
		}
	);

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Title & Text Reveal" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Badge text (optional)', 'cb-istp2027' ) }
					help={ __( 'e.g. "Main Theme", or a number such as 1.', 'cb-istp2027' ) }
					value={ badge }
					onChange={ ( value ) => setAttributes( { badge: value } ) }
				/>
				<div className="cb-istp2027-radio-inline">
					<RadioControl
						label={ __( 'Badge style', 'cb-istp2027' ) }
						selected={ badgeStyle }
						options={ [
							{ label: __( 'Outlined tag above the title', 'cb-istp2027' ), value: 'tag' },
							{ label: __( 'Square chip beside the title (title uses the h3 size)', 'cb-istp2027' ), value: 'chip' },
						] }
						onChange={ ( value ) => setAttributes( { badgeStyle: value } ) }
					/>
				</div>
			</div>
			<TextControl
				label={ __( 'Title (h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-istp2027-editor-field">
				<label className="cb-istp2027-editor-field__label">{ __( 'Text (always visible)', 'cb-istp2027' ) }</label>
				<div { ...innerBlocksProps } />
			</div>
			<TextControl
				label={ __( 'Hidden content: lead-in (bold)', 'cb-istp2027' ) }
				help={ __( 'e.g. "Questions for discussion:". Leave the lead-in and the list empty for no Read more link.', 'cb-istp2027' ) }
				value={ revealTitle }
				onChange={ ( value ) => setAttributes( { revealTitle: value } ) }
			/>
			<TextareaControl
				label={ __( 'Hidden content: list', 'cb-istp2027' ) }
				help={ __( 'One item per line.', 'cb-istp2027' ) }
				value={ revealList }
				onChange={ ( value ) => setAttributes( { revealList: value } ) }
			/>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'List icon', 'cb-istp2027' ) }
					selected={ listIcon }
					options={ [
						{ label: __( 'Question mark', 'cb-istp2027' ), value: 'question' },
						{ label: __( 'Bullet', 'cb-istp2027' ), value: 'bullet' },
						{ label: __( 'Tick', 'cb-istp2027' ), value: 'check' },
					] }
					onChange={ ( value ) => setAttributes( { listIcon: value } ) }
				/>
			</div>
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Link text when closed', 'cb-istp2027' ) }
					value={ moreLabel }
					onChange={ ( value ) => setAttributes( { moreLabel: value } ) }
				/>
				<TextControl
					label={ __( 'Link text when open', 'cb-istp2027' ) }
					value={ lessLabel }
					onChange={ ( value ) => setAttributes( { lessLabel: value } ) }
				/>
			</div>
		</EditorBlockShell>
	);
}
